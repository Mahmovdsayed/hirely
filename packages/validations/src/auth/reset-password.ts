import { z } from "zod"

export const resetPasswordSchema = z.object({
  newPassword: z.string().min(8).max(128),
})

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
