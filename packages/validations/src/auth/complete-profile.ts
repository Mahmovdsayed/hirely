import { z } from "zod"

export const completeProfileSchema = z.object({
  role: z.enum(["freelancer", "client", "organization"]),
  displayName: z.string().trim().min(2).max(100).optional(),
})

export type CompleteProfileInput = z.infer<typeof completeProfileSchema>
