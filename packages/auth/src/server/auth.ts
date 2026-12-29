import { drizzleAdapter } from "@better-auth/drizzle-adapter"
import { db, schema } from "@hirely/database"
import { generateId } from "@hirely/database/id"
import { authEmailQueue } from "@hirely/queue/email/auth-email-queue.service"
import { env, requireEnv } from "@hirely/env"
import { betterAuth } from "better-auth"
import { passkey } from "@better-auth/passkey"
import { redisStorage } from "@better-auth/redis-storage"
import { bearer, captcha, deviceAuthorization, haveIBeenPwned, organization, username } from "better-auth/plugins"
import redis from "@hirely/redis"
import { withTranslatedErrors } from "../i18n/auth-i18n"

if (env.NODE_ENV === "production" && !env.TURNSTILE_SECRET_KEY) {
  throw new Error("TURNSTILE_SECRET_KEY is required in production")
}

const baseAuth = betterAuth({
  appName: "Hirely",
  baseURL: env.BETTER_AUTH_URL,
  basePath: `${env.API_BASE_PATH}/api/auth`,
  secret: requireEnv("BETTER_AUTH_SECRET"),
  rateLimit: {
    storage: "secondary-storage",
    enabled: true,
    max: 100,
    window: 60, // seconds
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnEmailChange: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user: authUser, url }) => {
      await authEmailQueue.send({ kind: "verification", to: authUser.email, url })
    },
    async afterEmailVerification(user) {
      const results = await Promise.allSettled([
        authEmailQueue.send({ kind: "verified", to: user.email, url: env.BETTER_AUTH_URL }),
        authEmailQueue.send({ kind: "welcome", to: user.email, url: env.BETTER_AUTH_URL }),
      ])
      for (const result of results) {
        if (result.status === "rejected") console.error("Failed to send Better Auth email:", result.reason)
      }
    },
  },

  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      ...schema,
    },
  }),
  secondaryStorage: redis
    ? redisStorage({
        client: redis as unknown as Parameters<typeof redisStorage>[0]["client"],
        keyPrefix: "better-auth:",
      })
    : undefined,
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user: authUser, url }) => {
      await authEmailQueue.send({ kind: "password-reset", to: authUser.email, url })
    },
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: 60 * 60, // 1 hour
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
    storeSessionInDatabase: true,
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  user: {
    fields: {
      name: "displayName",
    },
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "freelancer",
        input: false,
      },
    },
  },
  verification: {
    fields: {
      value: "token",
    },
  },
  advanced: {
    database: {
      generateId,
    },
    ipAddress: {
      ipAddressHeaders: ["x-forwarded-for", "x-real-ip"],
      ipv6Subnet: 56,
    },
    useSecureCookies: env.NODE_ENV === "production",
    cookiePrefix: "hirely",
    crossSubDomainCookies: {
      enabled: Boolean(env.BETTER_AUTH_COOKIE_DOMAIN),
      domain: env.BETTER_AUTH_COOKIE_DOMAIN,
    },
  },
  trustedOrigins: Array.from(new Set([env.BETTER_AUTH_URL, "http://localhost:3000", "http://127.0.0.1:3000"])),
  plugins: [
    bearer(),
    passkey({
      schema: {
        passkey: {
          modelName: "passkeys",
          fields: { credentialID: "credentialId" },
        },
      },
    }),
    haveIBeenPwned(),
    ...(env.TURNSTILE_SECRET_KEY ? [captcha({ provider: "cloudflare-turnstile", secretKey: env.TURNSTILE_SECRET_KEY })] : []),
    username({
      maxUsernameLength: 50,
      displayUsername: true,
    }),
    deviceAuthorization({ verificationUri: "/device" }),
    organization({
      allowUserToCreateOrganization: (user) => user.role === "organization",
      creatorRole: "owner",
    }),
  ],
})

export const auth = withTranslatedErrors(baseAuth)
