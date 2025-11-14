import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import crypto from 'crypto'
import router from './routes'

export const createApp = (): express.Express => {
  const app = express()

  // Try to attach pino-http if available; otherwise just set request id
  let pinoHttp: any
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    pinoHttp = require('pino-http')
  } catch {}

  if (pinoHttp != null) {
    const httpLogger = pinoHttp({
      genReqId: (req: any, res: any) => {
        const existing = req.headers['x-request-id'] as string | undefined
        const id = existing ?? crypto.randomUUID()
        res.setHeader('x-request-id', id)
        return id
      }
    })
    app.use(httpLogger)
  } else {
    app.use((req, res, next) => {
      const existing = req.headers['x-request-id'] as string | undefined
      const id = existing ?? crypto.randomUUID()
      res.setHeader('x-request-id', id)
      next()
    })
  }

  // Access logs: try morgan, else fallback
  let morgan: any
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    morgan = require('morgan')
  } catch {}

  if (morgan != null) {
    app.use(morgan('combined'))
  } else {
    app.use((req, res, next) => {
      const start = Date.now()
      res.on('finish', () => {
        const ms = Date.now() - start
        // eslint-disable-next-line no-console
        console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`)
      })
      next()
    })
  }

  app.use(helmet())
  app.use(cors({ origin: '*' }))
  app.use(express.json({ limit: '2mb' }))
  app.use(express.urlencoded({ extended: true }))

  // Top-level healthz
  app.get('/healthz', (_req, res) => {
    res.status(200).json({ status: 'ok' })
  })

  app.use('/api', router)

  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Unhandled error', err)
    res.status(500).json({ error: 'Internal server error' })
  })

  return app
}
