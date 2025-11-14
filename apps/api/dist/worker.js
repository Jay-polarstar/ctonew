"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
// Dynamically require bullmq to avoid type resolution during local builds without dependency installed
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { Worker, QueueEvents } = require('bullmq');
const config_1 = require("./config");
const prisma_1 = require("./prisma");
const chunking_1 = require("./services/chunking");
const llm_1 = require("./llm");
const connection = config_1.config.redisUrl ? { url: config_1.config.redisUrl } : undefined;
if (!connection) {
    console.error('REDIS_URL not set. Worker cannot start.');
    process.exit(1);
}
const ingestEvents = new QueueEvents('ingestQueue', { connection });
ingestEvents.on('completed', ({ jobId }) => console.log(`[ingest] completed job ${jobId}`));
ingestEvents.on('failed', ({ jobId, failedReason }) => console.error(`[ingest] failed job ${jobId}: ${failedReason}`));
const keypointEvents = new QueueEvents('keypointQueue', { connection });
keypointEvents.on('completed', ({ jobId }) => console.log(`[keypoints] completed job ${jobId}`));
keypointEvents.on('failed', ({ jobId, failedReason }) => console.error(`[keypoints] failed job ${jobId}: ${failedReason}`));
const flashcardEvents = new QueueEvents('flashcardQueue', { connection });
flashcardEvents.on('completed', ({ jobId }) => console.log(`[flashcards] completed job ${jobId}`));
flashcardEvents.on('failed', ({ jobId, failedReason }) => console.error(`[flashcards] failed job ${jobId}: ${failedReason}`));
new Worker('ingestQueue', async (job) => {
    const { documentId, content, topics } = job.data;
    console.log(`[ingest] processing document ${documentId}`);
    const chunks = (0, chunking_1.chunkText)(content, config_1.config.maxChunkTokens, config_1.config.chunkOverlap);
    await prisma_1.prisma.chunk.createMany({
        data: chunks.map(c => ({
            documentId,
            content: c.content,
            startPos: c.startPos,
            endPos: c.endPos,
            tokenCount: c.tokenCount,
            chunkIndex: c.chunkIndex
        }))
    });
    if (topics && topics.length > 0) {
        await Promise.all(topics.map(async (name) => {
            await prisma_1.prisma.topicTag.upsert({ where: { name }, create: { name }, update: {} });
        }));
    }
    await prisma_1.prisma.document.update({
        where: { id: documentId },
        data: { status: 'ready', processedAt: new Date() }
    });
    return { chunkCount: chunks.length };
}, { connection, concurrency: 5 });
new Worker('keypointQueue', async (job) => {
    const { documentId, topics, maxPerTopic } = job.data;
    console.log(`[keypoints] generating for document ${documentId}`);
    const document = await prisma_1.prisma.document.findUnique({
        where: { id: documentId },
        include: { chunks: { orderBy: { chunkIndex: 'asc' } } }
    });
    if (!document)
        throw new Error('Document not found');
    const llm = (0, llm_1.createLLMProvider)(config_1.config.llm);
    const chunkContents = document.chunks.map(c => c.content);
    const extracted = await llm.summarizeChunks(chunkContents, topics);
    const topicSet = new Set();
    for (const t of topics ?? [])
        if (t.trim())
            topicSet.add(t.trim());
    for (const item of extracted)
        for (const t of item.topics ?? [])
            if (t.trim())
                topicSet.add(t.trim());
    const topicMap = new Map();
    const topicTags = await Promise.all(Array.from(topicSet).map(async (name) => {
        return await prisma_1.prisma.topicTag.upsert({ where: { name }, create: { name }, update: {} });
    }));
    topicTags.forEach(tag => { topicMap.set(tag.name, tag.id); });
    const totalLimit = (topics != null && topics.length > 0) ? (maxPerTopic ?? 10) * topics.length : (maxPerTopic ?? 10);
    const perTopicCounts = new Map();
    const keyPoints = [];
    for (let i = 0; i < extracted.length; i++) {
        if (keyPoints.length >= totalLimit)
            break;
        const item = extracted[i];
        const chunk = document.chunks.length > 0 ? document.chunks[i % document.chunks.length] : null;
        if (!chunk || item.content.trim().length === 0)
            continue;
        let itemTopics = (item.topics ?? []).filter(t => topicMap.has(t));
        if ((topics != null && topics.length > 0) && itemTopics.length === 0) {
            itemTopics = topics.filter(t => topicMap.has(t));
        }
        if (topics != null && topics.length > 0) {
            itemTopics = itemTopics.filter(topic => {
                const count = perTopicCounts.get(topic) ?? 0;
                if (count >= (maxPerTopic ?? 10))
                    return false;
                perTopicCounts.set(topic, count + 1);
                return true;
            });
            if (itemTopics.length === 0)
                continue;
        }
        const existing = await prisma_1.prisma.keyPoint.findFirst({ where: { documentId, content: item.content } });
        if (existing) {
            await prisma_1.prisma.keyPoint.update({
                where: { id: existing.id },
                data: {
                    importance: item.importance,
                    topics: itemTopics.length > 0 ? { connect: itemTopics.map(topic => ({ id: topicMap.get(topic) })) } : undefined
                }
            });
            continue;
        }
        await prisma_1.prisma.keyPoint.create({
            data: {
                documentId,
                chunkId: chunk.id,
                content: item.content,
                importance: item.importance,
                topics: itemTopics.length > 0 ? { connect: itemTopics.map(topic => ({ id: topicMap.get(topic) })) } : undefined
            }
        });
    }
    return { status: 'ok' };
}, { connection, concurrency: 3 });
new Worker('flashcardQueue', async (job) => {
    const { documentId, topics, style, perKeypoint } = job.data;
    console.log(`[flashcards] generating for document ${documentId}`);
    const document = await prisma_1.prisma.document.findUnique({
        where: { id: documentId },
        include: { keyPoints: { include: { topics: true } } }
    });
    if (!document)
        throw new Error('Document not found');
    let keyPoints = document.keyPoints;
    if (topics != null && topics.length > 0) {
        keyPoints = keyPoints.filter(kp => kp.topics.some(t => topics.includes(t.name)));
    }
    if (keyPoints.length === 0)
        throw new Error('No keypoints found');
    const llm = (0, llm_1.createLLMProvider)(config_1.config.llm);
    const keypointTexts = keyPoints.map(kp => kp.content);
    const cards = await llm.generateFlashcardsFromKeypoints(keypointTexts, style ?? 'qna');
    const deck = await prisma_1.prisma.deck.create({
        data: {
            name: `${document.filename} - ${style ?? 'qna'}`,
            documentId,
            topicName: topics?.join(', ')
        }
    });
    let created = 0;
    for (let i = 0; i < cards.length && i < keyPoints.length * ((perKeypoint ?? 1)); i++) {
        const card = cards[i];
        const keyPoint = keyPoints[Math.floor(i / (perKeypoint ?? 1))];
        await prisma_1.prisma.flashcard.create({
            data: {
                documentId,
                keyPointId: keyPoint.id,
                front: card.front,
                back: card.back,
                style: style ?? 'qna',
                decks: { connect: { id: deck.id } },
                topics: { connect: keyPoint.topics.map(t => ({ id: t.id })) }
            }
        });
        created += 1;
    }
    return { count: created };
}, { connection, concurrency: 3 });
console.log('Worker started for ingestQueue, keypointQueue, and flashcardQueue');
