import { createApp } from './app'
import { config } from './config'

const app = createApp()

const server = app.listen(config.port, () => {
  console.log(`API server listening on port ${config.port}`)
})

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server')
  server.close(() => {
    console.log('HTTP server closed')
  })
})
