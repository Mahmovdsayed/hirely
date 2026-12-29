import { z } from "zod"
import { emailSchema } from "../common/email"

export const forgotPasswordSchema = z.object({
  email: emailSchema,
})

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
