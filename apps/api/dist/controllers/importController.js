"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.importDocument = importDocument;
const zod_1 = require("zod");
const prisma_1 = require("../prisma");
const ingestion_1 = require("../services/ingestion");
const chunking_1 = require("../services/chunking");
const config_1 = require("../config");
const queues_1 = require("../queues");
const urlImportSchema = zod_1.z.object({
    url: zod_1.z.string().url(),
    type: zod_1.z.enum(['pdf', 'txt']),
    topics: zod_1.z.array(zod_1.z.string()).optional()
});
async function importDocument(req, res) {
    try {
        let ingested;
        let filename;
        let topics = [];
        let type = 'pdf';
        if (req.file != null) {
            const file = req.file;
            filename = file.originalname;
            type = filename.endsWith('.pdf') ? 'pdf' : 'txt';
            topics = req.body.topics != null ? JSON.parse(req.body.topics) : [];
            ingested = await (0, ingestion_1.extractFromBuffer)(file.buffer, type);
        }
        else {
            const parsed = urlImportSchema.parse(req.body);
            filename = parsed.url.split('/').pop() ?? 'document';
            topics = parsed.topics ?? [];
            type = parsed.type;
            ingested = await (0, ingestion_1.downloadAndExtract)(parsed.url, parsed.type);
        }
        const useQueue = (0, queues_1.isQueueEnabled)();
        const document = await prisma_1.prisma.document.create({
            data: {
                filename,
                sourceUrl: req.body.url,
                type: type,
                status: useQueue ? 'queued' : 'processing'
            }
        });
        if (useQueue) {
            await (0, queues_1.enqueueIngest)({ documentId: document.id, content: ingested.content, topics, type });
            res.status(201).json({
                id: document.id,
                filename: document.filename,
                status: 'queued',
                topics
            });
            return;
        }
        const chunks = (0, chunking_1.chunkText)(ingested.content, config_1.config.maxChunkTokens, config_1.config.chunkOverlap);
        await prisma_1.prisma.chunk.createMany({
            data: chunks.map(chunk => ({
                documentId: document.id,
                content: chunk.content,
                startPos: chunk.startPos,
                endPos: chunk.endPos,
                tokenCount: chunk.tokenCount,
                chunkIndex: chunk.chunkIndex
            }))
        });
        const topicTags = await Promise.all(topics.map(async (name) => {
            return await prisma_1.prisma.topicTag.upsert({
                where: { name },
                create: { name },
                update: {}
            });
        }));
        await prisma_1.prisma.document.update({
            where: { id: document.id },
            data: {
                status: 'ready',
                processedAt: new Date()
            }
        });
        res.status(201).json({
            id: document.id,
            filename: document.filename,
            status: 'ready',
            chunkCount: chunks.length,
            topics: topicTags.map(t => t.name)
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: 'Invalid input', details: error.errors });
            return;
        }
        console.error('Import error:', error);
        res.status(500).json({ error: 'Failed to import document' });
    }
}
