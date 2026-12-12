import { env } from "@hirely/env"
import { Elysia } from "elysia"
import { CACHE_TTL } from "./constants/cache"
import { cacheMiddleware } from "./middleware/cache"
import { i18nMiddleware } from "./middleware/i18n"
import { globalRateLimiter } from "./middleware/rate-limit"
import { authRoutes } from "./modules/auth/auth.routes"
import { getApiRoot, getHealthStatus } from "./modules/health/health.routes"
import { requestLogger } from "./observability/request-logger"

export const app = new Elysia()
  .use(requestLogger)
  .use(globalRateLimiter())
  .use(i18nMiddleware)
  .group(env.API_BASE_PATH, (api) =>
    api
      .use(
        cacheMiddleware({
          keyPrefix: "api-root",
          ttl: CACHE_TTL,
          shouldCache: (request) => new URL(request.url).pathname === `${env.API_BASE_PATH}/`,
        })
      )
      .get("/", getApiRoot)
      .get("/health", getHealthStatus)
  )
  .use(authRoutes)
