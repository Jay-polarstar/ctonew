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

router.post('/admin/import/document', adminAuth, upload.single('file'), importDocument)
router.post('/admin/generate/keypoints', adminAuth, generateLimiter, generateKeypoints)
router.post('/admin/generate/flashcards', adminAuth, generateLimiter, generateFlashcards)

router.get('/admin/documents', adminAuth, listDocuments)
router.get('/admin/topics', adminAuth, listTopics)

router.get('/study/due', studyLimiter, getDueFlashcards)
router.post('/study/review', studyLimiter, reviewFlashcard)

router.get('/progress/weak-topics', getWeakTopics)
router.get('/progress/summary', getProgressSummary)

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

export default router
