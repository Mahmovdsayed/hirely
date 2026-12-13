export const userRoles = ["organization", "freelancer", "client"] as const
export type UserRole = (typeof userRoles)[number]
