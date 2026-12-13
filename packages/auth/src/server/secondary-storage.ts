import { redisStorage } from "@better-auth/redis-storage"
import redis from "@hirely/redis"

type LocalValue = { value: string; expiresAt: number | null }
const localValues = new Map<string, LocalValue>()
let warnedRedisUnavailable = false

function getLocal(key: string): string | null {
  const entry = localValues.get(key)
  if (!entry) return null
  if (entry.expiresAt !== null && entry.expiresAt <= Date.now()) {
    localValues.delete(key)
    return null
  }
  return entry.value
}

function setLocal(key: string, value: string, ttlSeconds?: number): void {
  localValues.set(key, {
    value,
    expiresAt: ttlSeconds && ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null,
  })
}

function noteRedisFailure(error?: unknown): void {
  if (warnedRedisUnavailable) return
  warnedRedisUnavailable = true
  console.warn("Better Auth is using in-memory secondary storage because Redis is unavailable", error)
}

const redisStore = redis
  ? redisStorage({
      client: redis as unknown as Parameters<typeof redisStorage>[0]["client"],
      keyPrefix: "better-auth:",
    })
  : null

export const authSecondaryStorage = {
  async get(key: string): Promise<string | null> {
    if (redisStore && redis?.status === "ready") {
      try {
        const value = await redisStore.get(key)
        if (value !== null) return value
      } catch (error) {
        noteRedisFailure(error)
      }
    }
    return getLocal(key)
  },

  async getAndDelete(key: string): Promise<string | null> {
    if (redisStore && redis?.status === "ready") {
      try {
        const value = await redisStore.getAndDelete(key)
        if (typeof value === "string") return value
      } catch (error) {
        noteRedisFailure(error)
      }
    }
    const value = getLocal(key)
    localValues.delete(key)
    return value
  },

  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (redisStore && redis?.status === "ready") {
      try {
        await redisStore.set(key, value, ttl)
        localValues.delete(key)
        return
      } catch (error) {
        noteRedisFailure(error)
      }
    }
    setLocal(key, value, ttl)
  },

  async delete(key: string): Promise<void> {
    if (redisStore && redis?.status === "ready") {
      try {
        await redisStore.delete(key)
      } catch (error) {
        noteRedisFailure(error)
      }
    }
    localValues.delete(key)
  },

  async increment(key: string, ttl: number): Promise<number> {
    if (redisStore && redis?.status === "ready") {
      try {
        return await redisStore.increment(key, ttl)
      } catch (error) {
        noteRedisFailure(error)
      }
    }
    const next = Number(getLocal(key) ?? 0) + 1
    if (next === 1) setLocal(key, String(next), ttl)
    else {
      const entry = localValues.get(key)
      localValues.set(key, { value: String(next), expiresAt: entry?.expiresAt ?? null })
    }
    return next
  },

  async listKeys(): Promise<string[]> {
    if (redisStore && redis?.status === "ready") {
      try {
        return [...new Set([...(await redisStore.listKeys()), ...localValues.keys()])]
      } catch (error) {
        noteRedisFailure(error)
      }
    }
    return [...localValues.keys()].filter((key) => getLocal(key) !== null)
  },

  async clear(): Promise<void> {
    if (redisStore && redis?.status === "ready") {
      try {
        await redisStore.clear()
      } catch (error) {
        noteRedisFailure(error)
      }
    }
    localValues.clear()
  },
}
