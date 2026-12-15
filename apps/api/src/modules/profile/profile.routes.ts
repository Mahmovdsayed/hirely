import { completeProfileSchema } from "@hirely/validations/auth/complete-profile"
import { Elysia } from "elysia"
import { requireRole } from "../../middleware/auth"
import { i18nMiddleware } from "../../middleware/i18n"
import { zValidate } from "../../middleware/validate"
import { completeProfileController } from "./profile.controller"

export const profileRoutes = new Elysia({ name: "hirely-profile-routes", prefix: "/profile" })
  .use(i18nMiddleware)
  .use(requireRole("freelancer", "client", "organization"))
  .post("/complete", ...zValidate("json", completeProfileSchema, completeProfileController))
