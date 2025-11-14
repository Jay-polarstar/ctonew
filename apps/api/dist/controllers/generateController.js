"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateKeypoints = generateKeypoints;
exports.generateFlashcards = generateFlashcards;
const zod_1 = require("zod");
const prisma_1 = require("../prisma");
const llm_1 = require("../llm");
const config_1 = require("../config");
const queues_1 = require("../queues");
const keypointSchema = zod_1.z.object({
    documentId: zod_1.z.string().uuid(),
    topics: zod_1.z.array(zod_1.z.string()).optional(),
    maxPerTopic: zod_1.z.number().int().positive().optional().default(10)
});
const flashcardSchema = zod_1.z.object({
    documentId: zod_1.z.string().uuid(),
    topics: zod_1.z.array(zod_1.z.string()).optional(),
    style: zod_1.z.enum(['qna', 'cloze']).optional().default('qna'),
    perKeypoint: zod_1.z.number().int().positive().optional().default(1)
});
async function generateKeypoints(req, res) {
    try {
        const { documentId, topics, maxPerTopic } = keypointSchema.parse(req.body);
        const document = await prisma_1.prisma.document.findUnique({
            where: { id: documentId },
            include: { chunks: { orderBy: { chunkIndex: 'asc' } } }
        });
        if (document == null) {
            res.status(404).json({ error: 'Document not found' });
            return;
        }
        if ((0, queues_1.isQueueEnabled)()) {
            await (0, queues_1.enqueueKeypoints)({ documentId, topics, maxPerTopic });
            res.status(202).json({ queued: true, documentId });
            return;
        }
        const llm = (0, llm_1.createLLMProvider)(config_1.config.llm);
        const chunkContents = document.chunks.map(c => c.content);
        const extracted = await llm.summarizeChunks(chunkContents, topics);
        const topicSet = new Set();
        for (const topic of topics ?? []) {
            if (topic.trim().length > 0)
                topicSet.add(topic.trim());
        }
        for (const item of extracted) {
            for (const topic of item.topics ?? []) {
                if (topic.trim().length > 0)
                    topicSet.add(topic.trim());
            }
        }
        const topicMap = new Map();
        const topicTags = await Promise.all(Array.from(topicSet).map(async (name) => {
            return await prisma_1.prisma.topicTag.upsert({
                where: { name },
                create: { name },
                update: {}
            });
        }));
        topicTags.forEach(tag => { topicMap.set(tag.name, tag.id); });
        const totalLimit = (topics != null && topics.length > 0)
            ? maxPerTopic * topics.length
            : maxPerTopic;
        const perTopicCounts = new Map();
        const keyPoints = [];
        for (let i = 0; i < extracted.length; i++) {
            if (keyPoints.length >= totalLimit)
                break;
            const item = extracted[i];
            const chunk = document.chunks.length > 0
                ? document.chunks[i % document.chunks.length]
                : null;
            if (chunk == null || item.content.trim().length === 0) {
                continue;
            }
            let itemTopics = (item.topics ?? []).filter(t => topicMap.has(t));
            if ((topics != null && topics.length > 0) && itemTopics.length === 0) {
                itemTopics = topics.filter(t => topicMap.has(t));
            }
            if (topics != null && topics.length > 0) {
                itemTopics = itemTopics.filter(topic => {
                    const count = perTopicCounts.get(topic) ?? 0;
                    if (count >= maxPerTopic)
                        return false;
                    perTopicCounts.set(topic, count + 1);
                    return true;
                });
                if (itemTopics.length === 0)
                    continue;
            }
            const existing = await prisma_1.prisma.keyPoint.findFirst({
                where: {
                    documentId,
                    content: item.content
                }
            });
            if (existing != null) {
                keyPoints.push(await prisma_1.prisma.keyPoint.update({
                    where: { id: existing.id },
                    data: {
                        importance: item.importance,
                        topics: itemTopics.length > 0
                            ? {
                                connect: itemTopics.map(topic => ({ id: topicMap.get(topic) }))
                            }
                            : undefined
                    },
                    include: { topics: true }
                }));
                continue;
            }
            const keyPoint = await prisma_1.prisma.keyPoint.create({
                data: {
                    documentId,
                    chunkId: chunk.id,
                    content: item.content,
                    importance: item.importance,
                    topics: itemTopics.length > 0
                        ? {
                            connect: itemTopics.map(topic => ({ id: topicMap.get(topic) }))
                        }
                        : undefined
                },
                include: { topics: true }
            });
            keyPoints.push(keyPoint);
        }
        res.json({
            documentId,
            keyPointCount: keyPoints.length,
            keyPoints: keyPoints.map(kp => ({
                id: kp.id,
                content: kp.content,
                importance: kp.importance,
                topics: kp.topics.map(t => t.name)
            }))
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: 'Invalid input', details: error.errors });
            return;
        }
        console.error('Keypoint generation error:', error);
        res.status(500).json({ error: 'Failed to generate keypoints' });
    }
}
async function generateFlashcards(req, res) {
    try {
        const { documentId, topics, style, perKeypoint } = flashcardSchema.parse(req.body);
        const document = await prisma_1.prisma.document.findUnique({
            where: { id: documentId },
            include: {
                keyPoints: {
                    include: { topics: true }
                }
            }
        });
        if (document == null) {
            res.status(404).json({ error: 'Document not found' });
            return;
        }
        if ((0, queues_1.isQueueEnabled)()) {
            await (0, queues_1.enqueueFlashcards)({ documentId, topics, style, perKeypoint });
            res.status(202).json({ queued: true, documentId });
            return;
        }
        let keyPoints = document.keyPoints;
        if (topics != null && topics.length > 0) {
            keyPoints = keyPoints.filter(kp => kp.topics.some(t => topics.includes(t.name)));
        }
        if (keyPoints.length === 0) {
            res.status(400).json({ error: 'No keypoints found. Generate keypoints first.' });
            return;
        }
        const llm = (0, llm_1.createLLMProvider)(config_1.config.llm);
        const keypointTexts = keyPoints.map(kp => kp.content);
        const cards = await llm.generateFlashcardsFromKeypoints(keypointTexts, style);
        const deck = await prisma_1.prisma.deck.create({
            data: {
                name: `${document.filename} - ${style}`,
                documentId,
                topicName: topics?.join(', ')
            }
        });
        const flashcards = [];
        for (let i = 0; i < cards.length && i < keyPoints.length * perKeypoint; i++) {
            const card = cards[i];
            const keyPoint = keyPoints[Math.floor(i / perKeypoint)];
            const flashcard = await prisma_1.prisma.flashcard.create({
                data: {
                    documentId,
                    keyPointId: keyPoint.id,
                    front: card.front,
                    back: card.back,
                    style,
                    decks: { connect: { id: deck.id } },
                    topics: {
                        connect: keyPoint.topics.map(t => ({ id: t.id }))
                    }
                },
                include: { topics: true }
            });
            flashcards.push(flashcard);
        }
        res.json({
            deckId: deck.id,
            documentId,
            flashcardCount: flashcards.length,
            flashcards: flashcards.map(fc => ({
                id: fc.id,
                front: fc.front,
                back: fc.back,
                style: fc.style,
                topics: fc.topics.map(t => t.name)
            }))
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: 'Invalid input', details: error.errors });
            return;
        }
        console.error('Flashcard generation error:', error);
        res.status(500).json({ error: 'Failed to generate flashcards' });
    }
}
