import { resolveServerLocale } from "@hirely/i18n/server/locale-resolver"
import redis from "@hirely/redis"
import { Elysia } from "elysia"
import { CACHE_LOCK_NAMESPACE, CACHE_LOCK_POLL_ATTEMPTS, CACHE_LOCK_POLL_INTERVAL_MS, CACHE_LOCK_TTL_MS, CACHE_NAMESPACE, CACHE_TTL } from "../constants/cache"
import type { CacheOptions } from "@hirely/types/cache/options"

interface CacheRequestState {
  key: string
  lockKey?: string
  lockToken?: string
}

const requestStates = new WeakMap<Request, CacheRequestState>()

function getNormalizedQuery(url: URL): string {
  const entries = [...url.searchParams.entries()].sort(([keyA, valueA], [keyB, valueB]) => keyA.localeCompare(keyB) || valueA.localeCompare(valueB))

  if (entries.length === 0) return ""

  const normalized = new URLSearchParams()
  for (const [key, value] of entries) normalized.append(key, value)

  return `?${normalized.toString()}`
}

function hasCredentials(request: Request): boolean {
  if (request.headers.has("authorization") || request.headers.has("cookie")) return true

  const url = new URL(request.url)
  return [...url.searchParams.keys()].some((key) => /token|secret|password|code|key/i.test(key))
}

function getCacheKey(request: Request, keyPrefix: string, includeQuery: boolean): string {
  const url = new URL(request.url)
  const lang = resolveServerLocale(url.searchParams.get("lang"), request.headers.get("x-lang"), request.headers.get("accept-language"))
  const query = includeQuery ? getNormalizedQuery(url) : ""

  return `${CACHE_NAMESPACE}${keyPrefix}:${lang}:${url.pathname}${query}`
}

function cacheHit(body: string): Response {
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      "Cache-Control": "private, no-store",
      "X-Cache": "HIT",
      Vary: "Accept-Language, X-Lang",
    },
  })
}

async function releaseLock(state: CacheRequestState | undefined): Promise<void> {
  if (!redis || !state?.lockKey || !state.lockToken) return

  const releaseIfOwned = "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end"

  try {
    await redis.eval(releaseIfOwned, 1, state.lockKey, state.lockToken)
  } catch (error) {
    console.warn("Cache lock cleanup failed", error)
  }
}

function isJsonResponse(response: unknown): response is Response {
  return response instanceof Response && response.headers.get("content-type")?.includes("application/json") === true
}

export function cacheMiddleware(options: CacheOptions) {
  const { keyPrefix, ttl = CACHE_TTL, includeQuery = true, shouldCache } = options

  if (!keyPrefix.trim()) throw new Error("Cache middleware requires a non-empty keyPrefix")
  if (!Number.isInteger(ttl) || ttl < 1) throw new Error("Cache TTL must be a positive integer")

  return new Elysia({ name: `cache:${keyPrefix}` })
    .onBeforeHandle("global", async ({ request, set }) => {
      if (request.method !== "GET" || (shouldCache && !shouldCache(request))) {
        set.headers["X-Cache"] = "SKIP"
        return
      }

      if (hasCredentials(request)) {
        set.headers["X-Cache"] = "BYPASS"
        return
      }

      if (!redis || redis.status !== "ready") {
        set.headers["X-Cache"] = "BYPASS"
        return
      }

      const key = getCacheKey(request, keyPrefix, includeQuery)

      try {
        const cachedData = await redis.get(key)
        if (cachedData !== null) return cacheHit(cachedData)

        const lockKey = `${CACHE_LOCK_NAMESPACE}${key.slice(CACHE_NAMESPACE.length)}`
        const lockToken = Bun.randomUUIDv7()
        const acquired = Boolean(await redis.set(lockKey, lockToken, "PX", CACHE_LOCK_TTL_MS, "NX"))

        if (acquired) {
          requestStates.set(request, { key, lockKey, lockToken })
          return
        }

        for (let attempt = 0; attempt < CACHE_LOCK_POLL_ATTEMPTS; attempt++) {
          await new Promise((resolve) => setTimeout(resolve, CACHE_LOCK_POLL_INTERVAL_MS))
          const polledData = await redis.get(key)
          if (polledData !== null) return cacheHit(polledData)
        }

        requestStates.set(request, { key })
      } catch (error) {
        set.headers["X-Cache"] = "BYPASS"
        console.warn("Cache lookup failed; continuing without cache", error)
      }
    })
    .onAfterHandle("global", async ({ request, responseValue, set }) => {
      const state = requestStates.get(request)
      if (!state) return

      requestStates.delete(request)

      try {
        if (!redis || redis.status !== "ready") return

        let body: string | undefined

        if (responseValue instanceof Response) {
          if (!isJsonResponse(responseValue) || responseValue.status !== 200) return
          body = await responseValue.clone().text()
        } else if (set.status === undefined || set.status === 200) {
          body = JSON.stringify(responseValue)
        }

        if (body === undefined) return

        await redis.setex(state.key, ttl, body)
        set.headers["X-Cache"] = "MISS"
        set.headers["Cache-Control"] = "private, no-store"
        set.headers.Vary = "Accept-Language, X-Lang"
      } catch (error) {
        console.warn("Cache write failed; returning response without cache", error)
      } finally {
        await releaseLock(state)
      }
    })
    .onError("global", async ({ request }) => {
      const state = requestStates.get(request)
      requestStates.delete(request)
      await releaseLock(state)
    })
}

export async function invalidateCache(pattern: string): Promise<number> {
  if (!redis || redis.status !== "ready") {
    console.warn("Cache invalidation skipped: Redis is not ready", { pattern, status: redis?.status })
    return 0
  }

  const suffix = pattern.includes("*") ? pattern : `${pattern}*`
  const searchPattern = pattern.startsWith(CACHE_NAMESPACE) ? suffix : `${CACHE_NAMESPACE}${suffix}`
  let cursor = "0"
  let totalDeleted = 0

  try {
    do {
      const [nextCursor, keys] = await redis.scan(cursor, "MATCH", searchPattern, "COUNT", 100)
      cursor = nextCursor

      if (keys.length > 0) totalDeleted += await redis.del(...keys)
    } while (cursor !== "0")

    console.info("Cache invalidation completed", { pattern: searchPattern, deleted: totalDeleted })
    return totalDeleted
  } catch (error) {
    console.error("Cache invalidation failed", { pattern: searchPattern, error })
    throw error
  }
}

export async function invalidateCacheKey(key: string): Promise<void> {
  if (!redis || redis.status !== "ready") return

  const fullKey = key.startsWith(CACHE_NAMESPACE) ? key : `${CACHE_NAMESPACE}${key}`

  try {
    await redis.del(fullKey)
  } catch (error) {
    console.error("Cache key invalidation failed", { key: fullKey, error })
  }
}
