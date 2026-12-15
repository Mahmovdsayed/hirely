import { db, eq, schema } from "@hirely/database"
import type { CompleteProfileInput } from "@hirely/validations/auth/complete-profile"

export class ProfileService {
  async completeProfile(userId: string, input: CompleteProfileInput) {
    const [updatedUser] = await db
      .update(schema.user)
      .set({
        role: input.role,
        ...(input.displayName ? { displayName: input.displayName } : {}),
      })
      .where(eq(schema.user.id, userId))
      .returning()

    return updatedUser
  }
}

export const profileService = new ProfileService()
