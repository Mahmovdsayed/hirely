import { drizzleAdapter } from "@better-auth/drizzle-adapter"
import { db } from "@hirely/database"
import { generateId } from "@hirely/database/id"
import { account, session, user, verification } from "@hirely/database/auth-schema"
import { sendEmail } from "@hirely/email"
import { env, requireEnv } from "@hirely/env"
import { betterAuth } from "better-auth"

export const auth = betterAuth({
  appName: "Hirely",
  baseURL: env.BETTER_AUTH_URL,
  basePath: `${env.API_BASE_PATH}/api/auth`,
  secret: requireEnv("BETTER_AUTH_SECRET"),
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user: authUser, url }) => {
      await sendEmail({
        to: authUser.email,
        subject: "Reset your Hirely password",
        text: `Reset your password using this link: ${url}`,
      })
    },
  },
  advanced: {
    database: {
      generateId,
    },
  },
})
