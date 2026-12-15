import { auth } from "@hirely/auth/server/auth"
import { createHirelyTranslator } from "@hirely/i18n/server/hirely-translator"
import { resolveServerLocale } from "@hirely/i18n/server/locale-resolver"
import { type UserRole } from "@hirely/types/auth/role"
import { Elysia } from "elysia"
import { apiResponse } from "../utils/response"

function getTranslator(request: Request) {
  const url = new URL(request.url)
  const locale = resolveServerLocale(url.searchParams.get("lang"), request.headers.get("x-lang"), request.headers.get("accept-language"))
  return createHirelyTranslator(locale)
}

export const authMiddleware = new Elysia({ name: "hirely-auth-session" }).derive("global", async ({ request, status }) => {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) {
    const t = getTranslator(request)
    return status(401, apiResponse.payload(false, t("errors.unauthorized")))
  }
  return { authSession: session }
})

export const requireRole = (...roles: UserRole[]) =>
  new Elysia({ name: `hirely-role-${roles.join("-")}` }).use(authMiddleware).onBeforeHandle(({ authSession, request, status }) => {
    if (!roles.includes(authSession.user.role as UserRole)) {
      const t = getTranslator(request)
      return status(403, apiResponse.payload(false, t("errors.forbidden")))
    }
  })
