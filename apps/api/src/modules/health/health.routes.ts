import redis from "@hirely/redis"
import type { PublicContext } from "../../types/context"
import { apiResponse } from "../../utils/response"

export function getApiRoot({ lang, t }: PublicContext) {
  return apiResponse.ok(t, "common.ok", {
    service: "hirely-api",
    locale: lang,
    serviceName: t("common.appName"),
  })
}

export function getHealthStatus({ t }: PublicContext) {
  return apiResponse.ok(t, "common.ok", {
    status: "ok",
    redisConfigured: redis !== null,
    redisStatus: redis?.status ?? "disabled",
  })
}
