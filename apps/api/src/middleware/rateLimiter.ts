import rateLimit from 'express-rate-limit'
import { config } from '../config'

export const studyLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false
})

export const generateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: Math.max(3, Math.floor(config.rateLimit.max / 2)),
  standardHeaders: true,
  legacyHeaders: false
})
