import { Router } from 'express'
import multer from 'multer'
import { adminAuth } from '../middleware/auth'
import { studyLimiter, generateLimiter } from '../middleware/rateLimiter'
import { importDocument } from '../controllers/importController'
import { generateKeypoints, generateFlashcards } from '../controllers/generateController'
import { getDueFlashcards, reviewFlashcard } from '../controllers/studyController'
import { getWeakTopics, getProgressSummary } from '../controllers/progressController'
import { listDocuments, listTopics } from '../controllers/metaController'

const router = Router()
const upload = multer({ storage: multer.memoryStorage() })

router.post('/admin/import/document', adminAuth, upload.single('file'), (req, res, next) => { importDocument(req, res).catch(next) })
router.post('/admin/generate/keypoints', adminAuth, generateLimiter, (req, res, next) => { generateKeypoints(req, res).catch(next) })
router.post('/admin/generate/flashcards', adminAuth, generateLimiter, (req, res, next) => { generateFlashcards(req, res).catch(next) })

router.get('/admin/documents', adminAuth, (req, res, next) => { listDocuments(req, res).catch(next) })
router.get('/admin/topics', adminAuth, (req, res, next) => { listTopics(req, res).catch(next) })

router.get('/study/due', studyLimiter, (req, res, next) => { getDueFlashcards(req, res).catch(next) })
router.post('/study/review', studyLimiter, (req, res, next) => { reviewFlashcard(req, res).catch(next) })

router.get('/progress/weak-topics', (req, res, next) => { getWeakTopics(req, res).catch(next) })
router.get('/progress/summary', (req, res, next) => { getProgressSummary(req, res).catch(next) })

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

export default router
