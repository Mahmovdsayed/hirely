import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { config as loadEnvFile } from "dotenv"
import { z } from "zod"

loadEnvFile({ path: resolve(dirname(fileURLToPath(import.meta.url)), "../../../.env") })

const optionalUrl = z.preprocess((value: unknown) => (value === "" ? undefined : value), z.url().optional())
const optionalSecret = z.preprocess((value: unknown) => (value === "" ? undefined : value), z.string().min(32).optional())
const optionalString = z.preprocess((value: unknown) => (value === "" ? undefined : value), z.string().max(256).optional())

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
  API_BASE_PATH: z
    .string()
    .regex(/^\/[a-zA-Z0-9/_-]*$/)
    .transform((path) => path.replace(/\/+$/, ""))
    .default("/v2"),
  DATABASE_URL: optionalUrl,
  REDIS_URL: optionalUrl,
  BETTER_AUTH_URL: z.url().default("http://localhost:3000"),
  BETTER_AUTH_SECRET: optionalSecret,
  TURNSTILE_SECRET_KEY: optionalSecret,
  TRUST_PROXY: z.stringbool().default(false),
  LOAD_TEST_BYPASS_KEY: optionalString,
  BETTER_AUTH_COOKIE_DOMAIN: z.string().default("localhost"),
  SMTP_HOST: optionalString,
  SMTP_PORT: z.coerce.number().int().min(1).max(65_535).optional(),
  SMTP_SECURE: z.stringbool().default(false),
  SMTP_USER: optionalString,
  SMTP_FROM: optionalString,
  SMTP_PASSWORD: optionalString,
})

const runtime = globalThis as typeof globalThis & {
  Bun?: { env: Record<string, string | undefined> }
  process?: { env: Record<string, string | undefined> }
}

const runtimeEnv = runtime.Bun?.env ?? runtime.process?.env ?? {}

export const env = envSchema.parse(runtimeEnv)
export type Env = z.infer<typeof envSchema>

export function requireEnv(key: "DATABASE_URL" | "BETTER_AUTH_SECRET"): string {
  const value = env[key]
  if (!value) throw new Error(`${key} is required`)
  return value
}
