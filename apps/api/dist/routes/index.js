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
router.post('/admin/import/document', auth_1.adminAuth, upload.single('file'), (req, res, next) => { (0, importController_1.importDocument)(req, res).catch(next); });
router.post('/admin/generate/keypoints', auth_1.adminAuth, rateLimiter_1.generateLimiter, (req, res, next) => { (0, generateController_1.generateKeypoints)(req, res).catch(next); });
router.post('/admin/generate/flashcards', auth_1.adminAuth, rateLimiter_1.generateLimiter, (req, res, next) => { (0, generateController_1.generateFlashcards)(req, res).catch(next); });
router.get('/admin/documents', auth_1.adminAuth, (req, res, next) => { (0, metaController_1.listDocuments)(req, res).catch(next); });
router.get('/admin/topics', auth_1.adminAuth, (req, res, next) => { (0, metaController_1.listTopics)(req, res).catch(next); });
router.get('/study/due', rateLimiter_1.studyLimiter, (req, res, next) => { (0, studyController_1.getDueFlashcards)(req, res).catch(next); });
router.post('/study/review', rateLimiter_1.studyLimiter, (req, res, next) => { (0, studyController_1.reviewFlashcard)(req, res).catch(next); });
router.get('/progress/weak-topics', (req, res, next) => { (0, progressController_1.getWeakTopics)(req, res).catch(next); });
router.get('/progress/summary', (req, res, next) => { (0, progressController_1.getProgressSummary)(req, res).catch(next); });
router.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});
exports.default = router;
