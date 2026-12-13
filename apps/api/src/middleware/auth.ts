import { auth } from "@hirely/auth/server/auth"
import { type UserRole } from "@hirely/types/auth/role"
import { Elysia } from "elysia"

export const authMiddleware = new Elysia({ name: "hirely-auth-session" }).derive({ as: "scoped" }, async ({ request, status }) => {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return status(401, { message: "Unauthorized" })
  return { authSession: session }
})

export const requireRole = (...roles: UserRole[]) =>
  new Elysia({ name: `hirely-role-${roles.join("-")}` }).use(authMiddleware).onBeforeHandle(({ authSession, status }) => {
    if (!roles.includes(authSession.user.role as UserRole)) {
      return status(403, { message: "Forbidden" })
    }
  })
