import { env } from "@hirely/env"
import { createHirelyTranslator } from "@hirely/i18n/server/hirely-translator"
import { resolveServerLocale } from "@hirely/i18n/server/locale-resolver"
import redis from "@hirely/redis"
import type { RateLimitOptions } from "@hirely/types/rate-limit/options"
import { Elysia, type Context } from "elysia"
import {
  ADMIN_RATE_LIMIT_MAX,
  ADMIN_RATE_LIMIT_WINDOW_MS,
  AUTO_BAN_DURATION_MS,
  AUTO_BAN_TRACKING_WINDOW_MS,
  AUTO_BAN_VIOLATIONS,
  AUTH_RATE_LIMIT_MAX,
  AUTH_RATE_LIMIT_WINDOW_MS,
  GLOBAL_RATE_LIMIT_MAX,
  GLOBAL_RATE_LIMIT_WINDOW_MS,
  LOGIN_RATE_LIMIT_MAX,
  MESSAGE_RATE_LIMIT_MAX,
  RATE_LIMIT_NAMESPACE,
  STRICT_RATE_LIMIT_MAX,
} from "../constants/rate-limit"

type RateLimitContext = Pick<Context, "request" | "server"> & {
  set: { headers: Record<string, string | number | string[] | undefined>; status?: number | string }
}

type ApiRateLimitOptions = RateLimitOptions & {
  keyGenerator?: (context: RateLimitContext) => string | Promise<string>
  maxGenerator?: (context: RateLimitContext) => number | Promise<number>
  autoBanOnExcess?: boolean
}

interface RequestLimitState {
  key: string
  member: string
}

interface LoginLimitState {
  identifier: string
  max: number
}

const requestStates = new WeakMap<Request, RequestLimitState>()
const loginRequestStates = new WeakMap<Request, LoginLimitState>()

const incrementCounterScript = `
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local member = ARGV[4]
redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', now - window)
local count = redis.call('ZCARD', KEYS[1])
if count >= limit then
  local oldest = redis.call('ZRANGE', KEYS[1], 0, 0, 'WITHSCORES')
  local ttl = math.max(1, tonumber(oldest[2]) + window - now)
  return { count, ttl, 0 }
end
redis.call('ZADD', KEYS[1], now, member)
redis.call('PEXPIRE', KEYS[1], window)
return { count + 1, window, 1 }
`

const decrementCounterScript = `
redis.call('ZREM', KEYS[1], ARGV[1])
if redis.call('ZCARD', KEYS[1]) == 0 then redis.call('DEL', KEYS[1]) end
return 1
`

const registerViolationScript = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
return count
`

export function extractIp(context: Pick<RateLimitContext, "request" | "server">, trustProxyHeaders = false): string {
  if (trustProxyHeaders) {
    const realIp = context.request.headers.get("x-real-ip")?.trim()
    if (realIp) return realIp

    const forwardedFor = context.request.headers.get("x-forwarded-for")
    if (forwardedFor) return forwardedFor.split(",")[0]?.trim() || "unknown"
  }

  return context.server?.requestIP(context.request)?.address ?? "unknown"
}

function setRateLimitHeaders(
  headers: Record<string, string | number | string[] | undefined> | Headers,
  values: {
    max: number
    remaining: number
    ttlMs: number
    standardHeaders: boolean
    legacyHeaders: boolean
    retryAfter?: number
  }
): void {
  const { max, remaining, ttlMs, standardHeaders, legacyHeaders, retryAfter } = values
  const resetAfterSeconds = Math.max(1, Math.ceil(ttlMs / 1000))
  const setHeader = (name: string, value: string) => {
    if (headers instanceof Headers) headers.set(name, value)
    else headers[name] = value
  }

  if (standardHeaders) {
    setHeader("RateLimit-Limit", String(max))
    setHeader("RateLimit-Remaining", String(remaining))
    setHeader("RateLimit-Reset", String(resetAfterSeconds))
  }

  if (legacyHeaders) {
    setHeader("X-RateLimit-Limit", String(max))
    setHeader("X-RateLimit-Remaining", String(remaining))
    setHeader("X-RateLimit-Reset", String(Math.ceil((Date.now() + ttlMs) / 1000)))
  }

  if (retryAfter !== undefined) setHeader("Retry-After", String(retryAfter))
}

function createRateLimitResponse(
  context: Pick<RateLimitContext, "request">,
  values: {
    max: number
    ttlMs: number
    statusCode: number
    message?: string
    standardHeaders: boolean
    legacyHeaders: boolean
  }
): Response {
  const retryAfter = Math.max(1, Math.ceil(values.ttlMs / 1000))
  const url = new URL(context.request.url)
  const locale = resolveServerLocale(url.searchParams.get("lang"), context.request.headers.get("x-lang"), context.request.headers.get("accept-language"))
  const message = values.message ?? createHirelyTranslator(locale)("common.rateLimitExceeded")
  const headers = new Headers({ "Content-Type": "application/json; charset=UTF-8" })

  setRateLimitHeaders(headers, {
    max: values.max,
    remaining: 0,
    ttlMs: values.ttlMs,
    standardHeaders: values.standardHeaders,
    legacyHeaders: values.legacyHeaders,
    retryAfter,
  })

  return new Response(JSON.stringify({ success: false, message, retryAfter }), {
    status: values.statusCode,
    headers,
  })
}

function isValidLimit(value: number): boolean {
  return Number.isInteger(value) && value > 0
}

export function rateLimiter(options: ApiRateLimitOptions) {
  const {
    windowMs,
    max,
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
    message,
    statusCode = 429,
    standardHeaders = true,
    legacyHeaders = false,
    trustProxyHeaders = env.TRUST_PROXY,
    shouldLimit,
    keyGenerator,
    maxGenerator,
    autoBanOnExcess = false,
  } = options

  if (!isValidLimit(windowMs) || !isValidLimit(max)) {
    throw new Error("Rate limit windowMs and max must be positive integers")
  }
  if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
    throw new Error("Rate limit statusCode must be an HTTP error status")
  }

  return new Elysia({ name: `rate-limit:${keyGenerator ? "custom" : "ip"}:${windowMs}:${max}` })
    .onBeforeHandle("global", async (context) => {
      const { request } = context
      if ((shouldLimit && !shouldLimit(request)) || !redis || redis.status !== "ready") return

      const bypassKey = env.LOAD_TEST_BYPASS_KEY
      if (bypassKey && env.NODE_ENV !== "production" && request.headers.get("x-load-test") === bypassKey) {
        return
      }

      try {
        const identifier = keyGenerator ? await keyGenerator(context) : `${request.method}:${new URL(request.url).pathname}:${extractIp(context, trustProxyHeaders)}`
        const limit = maxGenerator ? await maxGenerator(context) : max
        if (!identifier || !isValidLimit(limit)) throw new Error("Rate limit key and max must be valid")

        const key = `${RATE_LIMIT_NAMESPACE}sliding:${identifier}`
        const member = crypto.randomUUID()
        const result = (await redis.eval(incrementCounterScript, 1, key, Date.now(), windowMs, limit, member)) as [number | string, number | string, number | string]
        const count = Number(result[0])
        const ttlMs = Math.max(1, Number(result[1]))

        if (Number(result[2]) === 0) {
          if (autoBanOnExcess && redis && redis.status === "ready") {
            const ipAddress = extractIp(context, trustProxyHeaders)
            if (ipAddress !== "unknown") {
              const violations = Number(await redis.eval(registerViolationScript, 1, `hirely:rate-abuse:${ipAddress}`, AUTO_BAN_TRACKING_WINDOW_MS))
              if (violations === AUTO_BAN_VIOLATIONS) {
                const { banIp } = await import("./ip-ban")
                await banIp({ ipAddress, reason: "Repeated rate-limit violations", durationMs: AUTO_BAN_DURATION_MS })
              }
            }
          }
          return createRateLimitResponse(context, {
            max: limit,
            ttlMs,
            statusCode,
            message,
            standardHeaders,
            legacyHeaders,
          })
        }

        setRateLimitHeaders(context.set.headers, {
          max: limit,
          remaining: Math.max(0, limit - count),
          ttlMs,
          standardHeaders,
          legacyHeaders,
        })

        if (skipSuccessfulRequests || skipFailedRequests) requestStates.set(request, { key, member })
      } catch (error) {
        console.error("Rate limiter Redis error; continuing without rate limit", error)
      }
    })
    .onAfterHandle("global", async ({ request, responseValue, set }) => {
      const state = requestStates.get(request)
      if (!state) return
      requestStates.delete(request)

      const configuredStatus = typeof set.status === "number" ? set.status : undefined
      const status = responseValue instanceof Response ? responseValue.status : (configuredStatus ?? 200)
      const successful = status >= 200 && status < 400
      const shouldDecrement = (skipSuccessfulRequests && successful) || (skipFailedRequests && !successful)
      if (!shouldDecrement || !redis || redis.status !== "ready") return

      try {
        await redis.eval(decrementCounterScript, 1, state.key, state.member)
      } catch (error) {
        console.error("Rate limiter counter adjustment failed", error)
      }
    })
}

export function globalRateLimiter(options: Partial<ApiRateLimitOptions> = {}) {
  return rateLimiter({
    windowMs: GLOBAL_RATE_LIMIT_WINDOW_MS,
    max: GLOBAL_RATE_LIMIT_MAX,
    standardHeaders: true,
    autoBanOnExcess: true,
    keyGenerator: (context) => `global:${extractIp(context, options.trustProxyHeaders ?? env.TRUST_PROXY)}`,
    ...options,
  })
}

export function authRateLimiter(options: Partial<ApiRateLimitOptions> = {}) {
  return rateLimiter({
    windowMs: AUTH_RATE_LIMIT_WINDOW_MS,
    max: AUTH_RATE_LIMIT_MAX,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    keyGenerator: (context) => `auth:${extractIp(context, options.trustProxyHeaders ?? env.TRUST_PROXY)}`,
    ...options,
  })
}

async function readLoginEmail(request: Request): Promise<string | undefined> {
  if (!request.headers.get("content-type")?.includes("application/json")) return undefined

  try {
    const body: unknown = await request.clone().json()
    if (typeof body !== "object" || body === null || !("email" in body)) return undefined

    const email = (body as { email?: unknown }).email
    if (typeof email !== "string") return undefined

    const normalized = email.trim().toLowerCase()
    return normalized || undefined
  } catch {
    return undefined
  }
}

async function hashEmail(email: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")
}

export function loginRateLimiter(options: Partial<ApiRateLimitOptions> = {}) {
  return rateLimiter({
    windowMs: AUTH_RATE_LIMIT_WINDOW_MS,
    max: AUTH_RATE_LIMIT_MAX,
    maxGenerator: (context) => loginRequestStates.get(context.request)?.max ?? AUTH_RATE_LIMIT_MAX,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    keyGenerator: async (context) => {
      const ip = extractIp(context, options.trustProxyHeaders ?? env.TRUST_PROXY)
      const email = await readLoginEmail(context.request)
      const limit = email ? LOGIN_RATE_LIMIT_MAX : AUTH_RATE_LIMIT_MAX
      const identifier = email ? `login:${ip}:${await hashEmail(email)}` : `login:${ip}`

      loginRequestStates.set(context.request, { identifier, max: limit })
      return identifier
    },
    ...options,
  })
}

export function messageRateLimiter(options: Partial<ApiRateLimitOptions> = {}) {
  return rateLimiter({
    windowMs: AUTH_RATE_LIMIT_WINDOW_MS,
    max: MESSAGE_RATE_LIMIT_MAX,
    standardHeaders: true,
    keyGenerator: (context) => `message:${extractIp(context, options.trustProxyHeaders ?? env.TRUST_PROXY)}`,
    ...options,
  })
}

export function strictRateLimiter(options: Partial<ApiRateLimitOptions> = {}) {
  return rateLimiter({
    windowMs: AUTH_RATE_LIMIT_WINDOW_MS,
    max: STRICT_RATE_LIMIT_MAX,
    standardHeaders: true,
    keyGenerator: (context) => `strict:${extractIp(context, options.trustProxyHeaders ?? env.TRUST_PROXY)}`,
    ...options,
  })
}

export function adminRateLimiter(options: Partial<ApiRateLimitOptions> = {}) {
  return rateLimiter({
    windowMs: ADMIN_RATE_LIMIT_WINDOW_MS,
    max: ADMIN_RATE_LIMIT_MAX,
    standardHeaders: true,
    keyGenerator: (context) => `admin:${extractIp(context, options.trustProxyHeaders ?? env.TRUST_PROXY)}`,
    ...options,
  })
}

export async function resetRateLimit(identifier: string): Promise<void> {
  if (!redis || redis.status !== "ready") return

  try {
    await redis.del(`${RATE_LIMIT_NAMESPACE}sliding:${identifier}`)
  } catch (error) {
    console.error("Rate limit reset failed", { identifier, error })
  }
}

export async function clearAllRateLimits(): Promise<void> {
  if (!redis || redis.status !== "ready") return

  let cursor = "0"
  do {
    const [nextCursor, keys] = await redis.scan(cursor, "MATCH", `${RATE_LIMIT_NAMESPACE}*`, "COUNT", 100)
    cursor = nextCursor
    if (keys.length > 0) await redis.del(...keys)
  } while (cursor !== "0")
}
