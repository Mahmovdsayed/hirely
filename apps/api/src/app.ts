import { createHirelyTranslator } from "@hirely/i18n/server/hirely-translator"
import { resolveServerLocale } from "@hirely/i18n/server/locale-resolver"
import { env } from "@hirely/env"
import { Elysia, NotFound, ParseError } from "elysia"
import { CACHE_TTL } from "./constants/cache"
import { cacheMiddleware } from "./middleware/cache"
import { i18nMiddleware } from "./middleware/i18n"
import { globalRateLimiter } from "./middleware/rate-limit"
import { authRoutes } from "./modules/auth/auth.routes"
import { profileRoutes } from "./modules/profile/profile.routes"
import { getApiRoot, getHealthStatus } from "./modules/health/health.routes"
import { requestLogger } from "./observability/request-logger"
import { apiResponse } from "./utils/response"
import { cors } from "@elysiajs/cors"
import { BunAdapter } from "elysia/adapter/bun"

export const app = new Elysia({
  prefix: env.API_BASE_PATH,
  normalize: true,
  adapter: BunAdapter,
  nativeStaticResponse: true,
  precompile: true,
  serve: {
    maxRequestBodySize: 10 * 1024 * 1024, // 10 MB
    idleTimeout: 60,
  },
})
  .use(requestLogger)
  .use(globalRateLimiter())
  .use(i18nMiddleware)
  .onError("global", ({ error, request }) => {
    const url = new URL(request.url)
    const locale = resolveServerLocale(url.searchParams.get("lang"), request.headers.get("x-lang"), request.headers.get("accept-language"))
    const translator = createHirelyTranslator(locale)

    if (error instanceof NotFound) {
      return apiResponse.notFound(translator, "errors.notFound")
    }

    if (error instanceof ParseError) {
      return apiResponse.badRequest(translator, "common.validationFailed")
    }

    console.error("[api] Unhandled request error:", error)
    return apiResponse.serverError(translator, "errors.server")
  })
  .use(
    cors({
      origin: Array.from(new Set([env.BETTER_AUTH_URL, "http://localhost:3000", "http://127.0.0.1:3000"])),
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      credentials: true,
      allowedHeaders: ["Content-Type", "Authorization", "x-lang", "lang"],
    })
  )
  .use(
    cacheMiddleware({
      keyPrefix: "api-root",
      ttl: CACHE_TTL,
      shouldCache: (request) => new URL(request.url).pathname === `${env.API_BASE_PATH}/`,
    })
  )
  .get("/", getApiRoot)
  .get("/health", getHealthStatus)
  .use(authRoutes)
  .use(profileRoutes)
