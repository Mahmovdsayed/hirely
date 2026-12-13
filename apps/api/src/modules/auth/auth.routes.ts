import { auth } from "@hirely/auth/server/auth"
import { env } from "@hirely/env"
import { Elysia } from "elysia"
import { authRateLimiter, loginRateLimiter } from "../../middleware/rate-limit"

const authBasePath = `${env.API_BASE_PATH}/api/auth`

export const authRoutes = new Elysia({ name: "hirely-auth-routes" })
  .use(
    authRateLimiter({
      shouldLimit: (request) => new URL(request.url).pathname.startsWith(`${authBasePath}/`),
    })
  )
  .use(
    loginRateLimiter({
      shouldLimit: (request) => request.method === "POST" && new URL(request.url).pathname === `${authBasePath}/sign-in/email`,
    })
  )
  .all(authBasePath, { parse: "none" }, ({ request }) => auth.handler(request))
  .all(`${authBasePath}/*`, { parse: "none" }, ({ request }) => auth.handler(request))
