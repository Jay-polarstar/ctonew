import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import router from './routes'

export const createApp = (): express.Express => {
  const app = express()

  app.use(helmet())
  app.use(cors({ origin: '*' }))
  app.use(express.json({ limit: '2mb' }))
  app.use(express.urlencoded({ extended: true }))

  app.use('/api', router)

  app.get('/healthz', (_req, res) => {
    res.status(200).json({ status: 'ok' })
  })

  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Unhandled error', err)
    res.status(500).json({ error: 'Internal server error' })
  })

  return app
}
