import { env } from "@hirely/env"
import { emailWorker } from "@hirely/queue/email/email-worker"
import { app } from "./app"

void emailWorker.start()
app.listen(env.PORT)

const host = app.server?.hostname ?? "localhost"
const port = app.server?.port ?? env.PORT
const baseUrl = `http://${host}:${port}${env.API_BASE_PATH}`

console.info(`[api] Hirely API ready | env=${env.NODE_ENV} | url=${baseUrl} | health=${baseUrl}/health`)

let shuttingDown = false

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return
  shuttingDown = true

  console.info(`[api] Received ${signal}; stopping email worker and HTTP server...`)

  try {
    await Promise.allSettled([emailWorker.stop(), app.stop(true)])
  } finally {
    process.exit(0)
  }
}

process.on("SIGINT", () => {
  void shutdown("SIGINT")
})

process.on("SIGTERM", () => {
  void shutdown("SIGTERM")
})
