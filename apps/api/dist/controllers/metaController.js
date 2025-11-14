"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listDocuments = listDocuments;
exports.listTopics = listTopics;
const prisma_1 = require("../prisma");
async function listDocuments(_req, res) {
    try {
        const documents = await prisma_1.prisma.document.findMany({
            orderBy: { uploadedAt: 'desc' }
        });
        res.json({
            documents: documents.map(doc => ({
                id: doc.id,
                filename: doc.filename,
                type: doc.type,
                status: doc.status,
                uploadedAt: doc.uploadedAt,
                processedAt: doc.processedAt
            }))
        });
    }
    catch (error) {
        console.error('List documents error:', error);
        res.status(500).json({ error: 'Failed to load documents' });
    }
}
async function listTopics(_req, res) {
    try {
        const topics = await prisma_1.prisma.topicTag.findMany({
            orderBy: { name: 'asc' }
        });
        res.json({
            topics: topics.map(topic => ({
                id: topic.id,
                name: topic.name
            }))
        });
    }
    catch (error) {
        console.error('List topics error:', error);
        res.status(500).json({ error: 'Failed to load topics' });
    }
}
