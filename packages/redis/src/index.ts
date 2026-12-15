import Redis from "ioredis"
import { env } from "@hirely/env"
import type RedisClient from "ioredis"
export { RedisClient }

const redisUrl = env.REDIS_URL
const nodeEnv = env.NODE_ENV

function getRedisTarget(url: string): string {
  try {
    const parsed = new URL(url)
    return `${parsed.hostname}:${parsed.port || "6379"}`
  } catch {
    return "configured URL"
  }
}

const redisTarget = redisUrl ? getRedisTarget(redisUrl) : null

const redis: Redis | null = redisUrl
  ? new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 2,
      enableOfflineQueue: false,
      connectTimeout: 5_000,
      retryStrategy(times) {
        if (times > 3) {
          console.warn("[redis] Connection failed after 3 retries; continuing with Redis disabled")
          return null
        }

        return Math.min(times * 150, 2_000)
      },
    })
  : null

redis?.on("connect", () => {
  console.info(`[redis] Connected to ${redisTarget}`)
})

redis?.on("ready", () => {
  console.info(`[redis] Ready to accept commands (target=${redisTarget})`)
})

redis?.on("error", (error: Error) => {
  if (nodeEnv !== "production" || redis.status === "end") {
    console.warn(`[redis] Connection error: ${error.message}`)
  }
})

redis?.on("end", () => {
  console.warn("[redis] Connection closed; continuing with Redis disabled")
})

if (redis) {
  console.info(`[redis] Connecting to ${redisTarget} (env=${nodeEnv}, timeout=5000ms)`)
  void redis.connect().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error)
    console.warn(`[redis] Initial connection failed (${message}); continuing with Redis disabled`)
  })
} else {
  console.info("[redis] REDIS_URL is not set; running with Redis disabled")
}

export { redis }
export default redis
