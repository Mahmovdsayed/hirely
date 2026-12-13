import { deleteIpBan, findActiveIpBan, upsertIpBan } from "@hirely/database"
import { env } from "@hirely/env"
import { isIP } from "node:net"
import { Elysia } from "elysia"
import redis from "@hirely/redis"
import { IP_BAN_NAMESPACE } from "../constants/rate-limit"
import { extractIp } from "./rate-limit"

const NEGATIVE_CACHE_TTL_MS = 5_000

export type IpBanInput = {
  ipAddress: string
  reason?: string
  durationMs?: number | null
  bannedBy?: string
}

function validateIp(ipAddress: string): string {
  const normalized = ipAddress.trim()
  if (isIP(normalized) === 0) throw new Error("A valid IPv4 or IPv6 address is required")
  return normalized
}

async function cacheIpBan(ipAddress: string, reason: string | null, expiresAt: Date | null): Promise<void> {
  if (!redis || redis.status !== "ready") return
  const cacheKey = `${IP_BAN_NAMESPACE}active:${ipAddress}`
  const value = JSON.stringify({ reason })
  if (expiresAt) {
    const ttl = expiresAt.getTime() - Date.now()
    if (ttl > 0) await redis.set(cacheKey, value, "PX", ttl)
    else await redis.del(cacheKey)
  } else {
    await redis.set(cacheKey, value)
  }
  await redis.del(`${IP_BAN_NAMESPACE}clear:${ipAddress}`)
}

export async function banIp(input: IpBanInput): Promise<void> {
  const ipAddress = validateIp(input.ipAddress)
  const durationMs = input.durationMs
  if (durationMs !== undefined && durationMs !== null && (!Number.isSafeInteger(durationMs) || durationMs <= 0)) {
    throw new Error("Ban duration must be a positive integer number of milliseconds")
  }

  const expiresAt = durationMs == null ? null : new Date(Date.now() + durationMs)
  await upsertIpBan({
    ipAddress,
    reason: input.reason ?? null,
    expiresAt,
    bannedBy: input.bannedBy ?? null,
  })
  await cacheIpBan(ipAddress, input.reason ?? null, expiresAt)
}

export async function unbanIp(rawIpAddress: string): Promise<void> {
  const ipAddress = validateIp(rawIpAddress)
  await deleteIpBan(ipAddress)
  if (redis?.status === "ready") {
    await redis.del(`${IP_BAN_NAMESPACE}active:${ipAddress}`, `${IP_BAN_NAMESPACE}clear:${ipAddress}`)
  }
}

export async function getIpBan(rawIpAddress: string): Promise<{ reason: string | null } | null> {
  const ipAddress = validateIp(rawIpAddress)
  if (redis?.status === "ready") {
    const active = await redis.get(`${IP_BAN_NAMESPACE}active:${ipAddress}`)
    if (active) {
      try {
        return JSON.parse(active) as { reason: string | null }
      } catch {
        return { reason: null }
      }
    }
    if (await redis.exists(`${IP_BAN_NAMESPACE}clear:${ipAddress}`)) return null
  }

  const ban = await findActiveIpBan(ipAddress)

  if (!ban) {
    if (redis?.status === "ready") {
      await redis.set(`${IP_BAN_NAMESPACE}clear:${ipAddress}`, "1", "PX", NEGATIVE_CACHE_TTL_MS)
    }
    return null
  }

  await cacheIpBan(ipAddress, ban.reason, ban.expiresAt)
  return { reason: ban.reason }
}

export const ipBanMiddleware = new Elysia({ name: "hirely-ip-ban" }).onBeforeHandle("global", async (context) => {
  const ipAddress = extractIp(context, env.TRUST_PROXY)
  if (ipAddress === "unknown") return

  try {
    const ban = await getIpBan(ipAddress)
    if (!ban) return

    return new Response(
      JSON.stringify({
        success: false,
        code: "IP_BANNED",
        message: "Access denied",
      }),
      {
        status: 403,
        headers: { "Content-Type": "application/json; charset=UTF-8" },
      }
    )
  } catch (error) {
    console.error("IP ban lookup failed", { ipAddress, error })
  }
})
