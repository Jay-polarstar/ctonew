import type { Request, Response, NextFunction } from 'express'
import { config } from '../config'

export function adminAuth (req: Request, res: Response, next: NextFunction): void {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (token === config.adminToken) {
    next()
  } else {
    res.status(401).json({ error: 'Unauthorized' })
  }
}
