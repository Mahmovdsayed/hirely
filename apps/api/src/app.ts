import { env } from "@hirely/env"
import { Elysia } from "elysia"
import { CACHE_TTL } from "./constants/cache"
import { cacheMiddleware } from "./middleware/cache"
import { i18nMiddleware } from "./middleware/i18n"
import { globalRateLimiter } from "./middleware/rate-limit"
import { authRoutes } from "./modules/auth/auth.routes"
import { getApiRoot, getHealthStatus } from "./modules/health/health.routes"
import { requestLogger } from "./observability/request-logger"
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
  .use(
    cors({
      origin: ["*"],
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      credentials: true,
      allowedHeaders: ["Content-Type", "Authorization"],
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
