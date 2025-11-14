"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const importController_1 = require("../controllers/importController");
const generateController_1 = require("../controllers/generateController");
const studyController_1 = require("../controllers/studyController");
const progressController_1 = require("../controllers/progressController");
const metaController_1 = require("../controllers/metaController");
const router = (0, express_1.Router)();
const upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage() });
router.post('/admin/import/document', auth_1.adminAuth, upload.single('file'), importController_1.importDocument);
router.post('/admin/generate/keypoints', auth_1.adminAuth, rateLimiter_1.generateLimiter, generateController_1.generateKeypoints);
router.post('/admin/generate/flashcards', auth_1.adminAuth, rateLimiter_1.generateLimiter, generateController_1.generateFlashcards);
router.get('/admin/documents', auth_1.adminAuth, metaController_1.listDocuments);
router.get('/admin/topics', auth_1.adminAuth, metaController_1.listTopics);
router.get('/study/due', rateLimiter_1.studyLimiter, studyController_1.getDueFlashcards);
router.post('/study/review', rateLimiter_1.studyLimiter, studyController_1.reviewFlashcard);
router.get('/progress/weak-topics', progressController_1.getWeakTopics);
router.get('/progress/summary', progressController_1.getProgressSummary);
router.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});
exports.default = router;
