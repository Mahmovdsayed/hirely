import type { Locale } from "@hirely/i18n/core/locales"
import type { ApiFailure, ApiSuccess } from "@hirely/types/common/api-response"
import type { CompleteProfileInput } from "@hirely/validations/auth/complete-profile"
import { resolveApiBaseUrl } from "./env"

export interface ApiClientConfig {
  baseUrl?: string
  basePath?: string
  credentials?: RequestCredentials
  getLang?: () => Locale | undefined
  getToken?: () => string | null | undefined | Promise<string | null | undefined>
  fetch?: typeof globalThis.fetch
}

export interface ValidationIssue {
  target?: string
  path: string
  message: string
}

export class ApiClientError extends Error {
  public readonly status: number
  public readonly errors?: ValidationIssue[]
  public readonly data: ApiFailure | Record<string, unknown>

  constructor(status: number, message: string, data: ApiFailure | Record<string, unknown>, errors?: ValidationIssue[]) {
    super(message)
    this.name = "ApiClientError"
    this.status = status
    this.data = data
    if (errors) this.errors = errors
  }
}

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

interface RequestOptions<TBody = unknown, TQuery extends Record<string, string | number | boolean | undefined> = Record<string, string | number | boolean | undefined>> {
  body?: TBody
  query?: TQuery
  headers?: HeadersInit
  lang?: Locale
  signal?: AbortSignal
}

function buildUrl(base: string, path: string, query?: Record<string, string | number | boolean | undefined>): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  const url = `${base}${normalizedPath}`
  if (!query) return url

  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) search.set(key, String(value))
  }

  const queryString = search.toString()
  return queryString ? `${url}?${queryString}` : url
}

export function createApiClient(config: ApiClientConfig = {}) {
  const base = resolveApiBaseUrl(config.baseUrl, config.basePath)
  const fetchImpl = config.fetch ?? globalThis.fetch

  async function request<TResponse extends Record<string, unknown> = Record<never, never>, TBody = unknown>(
    method: HttpMethod,
    path: string,
    options: RequestOptions<TBody> = {}
  ): Promise<ApiSuccess<TResponse>> {
    const headers = new Headers(options.headers)
    const lang = options.lang ?? config.getLang?.()
    if (lang && !headers.has("x-lang")) {
      headers.set("x-lang", lang)
    }

    const token = await config.getToken?.()
    if (token && !headers.has("authorization")) {
      headers.set("authorization", `Bearer ${token}`)
    }

    let bodyPayload: BodyInit | undefined
    if (options.body !== undefined) {
      if (options.body instanceof FormData) {
        bodyPayload = options.body
      } else {
        if (!headers.has("content-type")) headers.set("content-type", "application/json")
        bodyPayload = JSON.stringify(options.body)
      }
    }

    const response = await fetchImpl(buildUrl(base, path, options.query), {
      method,
      headers,
      credentials: config.credentials ?? "include",
      ...(bodyPayload !== undefined ? { body: bodyPayload } : {}),
      ...(options.signal ? { signal: options.signal } : {}),
    })

    const payload = (await response.json().catch(() => ({
      success: false,
      message: response.statusText || "Request failed",
    }))) as ApiSuccess<TResponse> | (ApiFailure & { errors?: ValidationIssue[] })

    if (!response.ok || payload.success === false) {
      const failure = payload as ApiFailure & { errors?: ValidationIssue[] }
      throw new ApiClientError(response.status, failure.message || "Request failed", failure, failure.errors)
    }

    return payload
  }

  return {
    request,
    health: {
      root: (options?: Pick<RequestOptions, "lang" | "signal">) => request<{ service: string; locale: Locale; serviceName: string }>("GET", "/", options),
      status: (options?: Pick<RequestOptions, "lang" | "signal">) => request<{ status: string; redisConfigured: boolean; redisStatus: string }>("GET", "/health", options),
    },
    profile: {
      complete: (body: CompleteProfileInput, options?: Pick<RequestOptions, "lang" | "signal">) =>
        request<{ user: Record<string, unknown> }>("POST", "/profile/complete", { ...options, body }),
    },
  }
}

export type ApiClient = ReturnType<typeof createApiClient>
export const apiClient = createApiClient()
