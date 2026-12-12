import { createHirelyTranslator } from "@hirely/i18n/server/hirely-translator"
import { resolveServerLocale } from "@hirely/i18n/server/locale-resolver"
import redis from "@hirely/redis"

export function getApiRoot({ request }: { request: Request }) {
  const url = new URL(request.url)
  const locale = resolveServerLocale(url.searchParams.get("lang"), request.headers.get("x-lang"), request.headers.get("accept-language"))

  return {
    success: true,
    service: "hirely-api",
    locale,
    serviceName: createHirelyTranslator(locale)("common.appName"),
  }
}

export function getHealthStatus() {
  return {
    status: "ok",
    redisConfigured: redis !== null,
    redisStatus: redis?.status ?? "disabled",
  }
}
