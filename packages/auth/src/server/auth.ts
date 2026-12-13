import { drizzleAdapter } from "@better-auth/drizzle-adapter"
import { db, schema } from "@hirely/database"
import { generateId } from "@hirely/database/id"
import { sendEmail } from "@hirely/email"
import { env, requireEnv } from "@hirely/env"
import { betterAuth } from "better-auth"
import { passkey } from "@better-auth/passkey"
import { redisStorage } from "@better-auth/redis-storage"
import { bearer, captcha, deviceAuthorization, haveIBeenPwned, organization, username } from "better-auth/plugins"
import redis from "@hirely/redis"

if (env.NODE_ENV === "production" && !env.TURNSTILE_SECRET_KEY) {
  throw new Error("TURNSTILE_SECRET_KEY is required in production")
}

export const auth = betterAuth({
  appName: "Hirely",
  baseURL: env.BETTER_AUTH_URL,
  basePath: `${env.API_BASE_PATH}/api/auth`,
  secret: requireEnv("BETTER_AUTH_SECRET"),
  rateLimit: {
    storage: "secondary-storage",
    enabled: true,
    max: 100,
    windowMs: 60 * 1000,
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnEmailChange: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user: authUser, url }) => {
      await sendEmail({
        to: authUser.email,
        subject: "Verify your Hirely email",
        text: `Verify your email using this link: ${url}`,
      })
    },
    async afterEmailVerification(user, request) {
      await sendEmail({
        to: user.email,
        subject: "Your Hirely email has been verified",
        text: `Your email has been successfully verified. You can now log in to your account.`,
      })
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
      await sendEmail({
        to: authUser.email,
        subject: "Reset your Hirely password",
        text: `Reset your password using this link: ${url}`,
      })
    },
    onExistingUserSignUp: async ({ user }, request) => {
      console.log(`Existing user ${user.email} attempted to sign up again.`)
    },
  },
  socialProviders: {
    google: {
      clientId: "",
      clientSecret: "",
      enabled: true,
    },
    github: {
      clientId: "",
      clientSecret: "",
      enabled: true,
    },
    discord: {
      clientId: "",
      clientSecret: "",
      enabled: true,
    },
    facebook: {
      clientId: "",
      clientSecret: "",
      enabled: true,
    },
    twitter: {
      clientId: "",
      clientSecret: "",
      enabled: true,
    },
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
        input: true,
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
    useSecureCookies: true,
    cookiePrefix: "hirely",
    crossSubDomainCookies: {
      enabled: true,
      domain: env.BETTER_AUTH_COOKIE_DOMAIN,
    },
  },
  trustedOrigins: [env.BETTER_AUTH_URL],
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
