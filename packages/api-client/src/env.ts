const DEFAULT_API_ORIGIN = "http://localhost:3000"
const DEFAULT_API_BASE_PATH = "/v2"

function readPublicEnv(key: string): string | undefined {
  const runtime = globalThis as typeof globalThis & {
    process?: { env?: Record<string, string | undefined> }
  }
  return runtime.process?.env?.[key]
}

export function resolveApiBaseUrl(baseUrl?: string, basePath?: string): string {
  const origin = (baseUrl ?? readPublicEnv("NEXT_PUBLIC_API_URL") ?? readPublicEnv("EXPO_PUBLIC_API_URL") ?? readPublicEnv("API_URL") ?? DEFAULT_API_ORIGIN).replace(/\/+$/, "")
  const normalizedPath = (basePath ?? readPublicEnv("NEXT_PUBLIC_API_BASE_PATH") ?? readPublicEnv("EXPO_PUBLIC_API_BASE_PATH") ?? DEFAULT_API_BASE_PATH).replace(/\/+$/, "")
  return `${origin}${normalizedPath}`
}
