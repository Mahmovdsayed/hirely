import Redis from "ioredis"
import { env } from "@hirely/env"
import type RedisClient from "ioredis"
export { RedisClient }

const redisUrl = env.REDIS_URL
const nodeEnv = env.NODE_ENV

const redis: Redis | null = redisUrl
  ? new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 2,
      enableOfflineQueue: false,
      connectTimeout: 5_000,
      retryStrategy(times) {
        if (times > 3) {
          console.warn("Redis connection failed after 3 retries; continuing without Redis")
          return null
        }

        return Math.min(times * 150, 2_000)
      },
    })
  : null

redis?.on("connect", () => {
  console.info("Redis: connected to server")
})

redis?.on("ready", () => {
  console.info("Redis: ready")
})

redis?.on("error", (error: Error) => {
  if (nodeEnv !== "production" || redis.status === "end") {
    console.warn("Redis connection error:", error.message)
  }
})

redis?.on("end", () => {
  console.warn("Redis: connection ended; continuing without Redis")
})

if (redis) {
  console.info("Redis: configured, connecting...")
  void redis.connect().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error)
    console.warn("Redis: initial connection failed:", message)
  })
} else {
  console.info("Redis: REDIS_URL is not set; running without Redis")
}

export { redis }
export default redis
