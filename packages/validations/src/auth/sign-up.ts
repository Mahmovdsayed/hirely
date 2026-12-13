import { z } from "zod"
import { emailSchema } from "../common/email"

export const signUpSchema = z.object({
  firstName: z.string().trim().min(1).max(50),
  lastName: z.string().trim().min(1).max(50),
  email: emailSchema,
  password: z.string().min(8).max(128),
})

export type SignUpInput = z.infer<typeof signUpSchema>
