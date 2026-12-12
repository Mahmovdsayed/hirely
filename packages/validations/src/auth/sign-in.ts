import { z } from "zod"

import { emailSchema } from "../common/email"

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
})

export type SignInInput = z.infer<typeof signInSchema>
