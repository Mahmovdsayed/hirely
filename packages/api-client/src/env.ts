const DEFAULT_API_ORIGIN = "http://localhost:8080"
const DEFAULT_API_BASE_PATH = "/v2"

export function resolveApiBaseUrl(baseUrl?: string, basePath?: string): string {
  const origin = (
    baseUrl ||
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.EXPO_PUBLIC_API_URL ||
    process.env.API_URL ||
    DEFAULT_API_ORIGIN
  ).replace(/\/+$/, "")
  const normalizedPath = (
    basePath ||
    process.env.NEXT_PUBLIC_API_BASE_PATH ||
    process.env.EXPO_PUBLIC_API_BASE_PATH ||
    DEFAULT_API_BASE_PATH
  ).replace(/\/+$/, "")
  return `${origin}${normalizedPath}`
}
