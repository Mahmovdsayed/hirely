"use client"

import { passkeyClient } from "@better-auth/passkey/client"
import { deviceAuthorizationClient, inferAdditionalFields, organizationClient, usernameClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"
import type { auth } from "./server/auth"

const DEFAULT_AUTH_ORIGIN = "http://localhost:8080"
const DEFAULT_API_BASE_PATH = "/v2"

export function resolveAuthBaseUrl(baseUrl?: string, basePath?: string): string {
  const origin = (
    baseUrl ||
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    DEFAULT_AUTH_ORIGIN
  ).replace(/\/+$/, "")

  const prefix = (basePath || process.env.NEXT_PUBLIC_API_BASE_PATH || DEFAULT_API_BASE_PATH).replace(/\/+$/, "")
  return `${origin}${prefix}/api/auth`
}

export function createHirelyAuthClient(baseURL = resolveAuthBaseUrl()) {
  return createAuthClient({
    baseURL,
    plugins: [
      inferAdditionalFields<typeof auth>(),
      passkeyClient(),
      usernameClient(),
      deviceAuthorizationClient(),
      organizationClient(),
    ],
  })
}

export type HirelyAuthClient = ReturnType<typeof createHirelyAuthClient>
export const authClient = createHirelyAuthClient()
