import { env } from "@hirely/env"
import { Elysia } from "elysia"
import { CACHE_TTL } from "./constants/cache"
import { cacheMiddleware } from "./middleware/cache"
import { i18nMiddleware } from "./middleware/i18n"
import { ipBanMiddleware } from "./middleware/ip-ban"
import { globalRateLimiter } from "./middleware/rate-limit"
import { authRoutes } from "./modules/auth/auth.routes"
import { getApiRoot, getHealthStatus } from "./modules/health/health.routes"
import { requestLogger } from "./observability/request-logger"
import { cors } from "@elysiajs/cors"

export const app = new Elysia()
  .use(requestLogger)
  .use(ipBanMiddleware)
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
