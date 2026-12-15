import type { CompleteProfileInput } from "@hirely/validations/auth/complete-profile"
import type { AuthContext } from "../../types/context"
import { apiResponse } from "../../utils/response"
import { profileService } from "./profile.service"

export async function completeProfileController({ authSession, body, t }: AuthContext<{ body: CompleteProfileInput }>) {
  const user = await profileService.completeProfile(authSession.user.id, body)
  return apiResponse.ok(t, "auth.profileCompleted", { user })
}
