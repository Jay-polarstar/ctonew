"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDueFlashcards = getDueFlashcards;
exports.reviewFlashcard = reviewFlashcard;
const zod_1 = require("zod");
const prisma_1 = require("../prisma");
const scheduler_1 = require("../services/scheduler");
const reviewSchema = zod_1.z.object({
    flashcardId: zod_1.z.string().uuid(),
    grade: zod_1.z.number().int().min(0).max(5),
    timeTaken: zod_1.z.number().int().positive().optional()
});
async function getDueFlashcards(req, res) {
    try {
        const topic = zod_1.z.string().optional().parse(req.query.topic);
        const limit = zod_1.z.coerce.number().int().positive().default(20).parse(req.query.limit);
        const now = new Date();
        const where = {
            nextReview: { lte: now }
        };
        if (topic != null) {
            where.topics = {
                some: { name: topic }
            };
        }
        const flashcards = await prisma_1.prisma.flashcard.findMany({
            where,
            take: limit,
            orderBy: { nextReview: 'asc' },
            include: {
                topics: true,
                reviewLogs: {
                    orderBy: { reviewedAt: 'desc' },
                    take: 5
                }
            }
        });
        res.json({
            due: flashcards.length,
            flashcards: flashcards.map(fc => ({
                id: fc.id,
                front: fc.front,
                back: fc.back,
                style: fc.style,
                topics: fc.topics.map(t => t.name),
                nextReview: fc.nextReview,
                repetition: fc.repetition,
                recentReviews: fc.reviewLogs.length
            }))
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: 'Invalid input', details: error.errors });
            return;
        }
        console.error('Get due flashcards error:', error);
        res.status(500).json({ error: 'Failed to fetch due flashcards' });
    }
}
async function reviewFlashcard(req, res) {
    try {
        const { flashcardId, grade, timeTaken } = reviewSchema.parse(req.body);
        const flashcard = await prisma_1.prisma.flashcard.findUnique({
            where: { id: flashcardId },
            include: { reviewLogs: true }
        });
        if (flashcard == null) {
            res.status(404).json({ error: 'Flashcard not found' });
            return;
        }
        const newState = (0, scheduler_1.applyReview)(flashcard, grade);
        const [updated] = await prisma_1.prisma.$transaction([
            prisma_1.prisma.flashcard.update({
                where: { id: flashcardId },
                data: {
                    easeFactor: newState.easeFactor,
                    interval: newState.interval,
                    repetition: newState.repetition,
                    nextReview: newState.nextReview
                }
            }),
            prisma_1.prisma.reviewLog.create({
                data: {
                    flashcardId,
                    grade,
                    timeTaken: timeTaken ?? null
                }
            })
        ]);
        res.json({
            flashcardId: updated.id,
            nextReview: updated.nextReview,
            interval: updated.interval,
            repetition: updated.repetition
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: 'Invalid input', details: error.errors });
            return;
        }
        console.error('Review error:', error);
        res.status(500).json({ error: 'Failed to record review' });
    }
}
