import { drizzle } from "drizzle-orm/neon-http"
import { defineRelations } from "drizzle-orm/relations"
import { and, eq, gt, isNull, or } from "drizzle-orm"
import { requireEnv } from "@hirely/env"
import * as schema from "./schema/index"

const databaseUrl = requireEnv("DATABASE_URL")

const relations = defineRelations(schema, (r) => ({
  user: {
    accounts: r.many.account({ from: r.user.id, to: r.account.userId }),
    sessions: r.many.session({ from: r.user.id, to: r.session.userId }),
    devices: r.many.devices({ from: r.user.id, to: r.devices.userId }),
    passkeys: r.many.passkeys({ from: r.user.id, to: r.passkeys.userId }),
    loginHistory: r.many.loginHistory({ from: r.user.id, to: r.loginHistory.userId }),
    organizationMemberships: r.many.member({ from: r.user.id, to: r.member.userId }),
    organizationInvitations: r.many.invitation({ from: r.user.id, to: r.invitation.inviterId }),
    profile: r.one.profile({ from: r.user.id, to: r.profile.userId }),
    deviceCodes: r.many.deviceCode({ from: r.user.id, to: r.deviceCode.userId }),
  },
  account: {
    user: r.one.user({ from: r.account.userId, to: r.user.id }),
  },
  session: {
    user: r.one.user({ from: r.session.userId, to: r.user.id }),
    device: r.one.devices({ from: r.session.deviceId, to: r.devices.id }),
  },
  devices: {
    user: r.one.user({ from: r.devices.userId, to: r.user.id }),
    sessions: r.many.session({ from: r.devices.id, to: r.session.deviceId }),
  },
  loginHistory: {
    user: r.one.user({ from: r.loginHistory.userId, to: r.user.id }),
  },
  passkeys: {
    user: r.one.user({ from: r.passkeys.userId, to: r.user.id }),
  },
  organization: {
    members: r.many.member({ from: r.organization.id, to: r.member.organizationId }),
    invitations: r.many.invitation({ from: r.organization.id, to: r.invitation.organizationId }),
  },
  member: {
    organization: r.one.organization({ from: r.member.organizationId, to: r.organization.id }),
    user: r.one.user({ from: r.member.userId, to: r.user.id }),
  },
  invitation: {
    organization: r.one.organization({ from: r.invitation.organizationId, to: r.organization.id }),
    inviter: r.one.user({ from: r.invitation.inviterId, to: r.user.id }),
  },
  profile: {
    user: r.one.user({ from: r.profile.userId, to: r.user.id }),
  },
  deviceCode: {
    user: r.one.user({ from: r.deviceCode.userId, to: r.user.id }),
  },
}))

export const db = drizzle(databaseUrl, { relations })
export type Database = typeof db
export { schema }

export async function upsertIpBan(ban: typeof schema.ipBans.$inferInsert): Promise<void> {
  await db
    .insert(schema.ipBans)
    .values(ban)
    .onConflictDoUpdate({
      target: schema.ipBans.ipAddress,
      set: {
        reason: ban.reason ?? null,
        expiresAt: ban.expiresAt ?? null,
        bannedBy: ban.bannedBy ?? null,
        bannedAt: new Date(),
      },
    })
}

export async function findActiveIpBan(ipAddress: string): Promise<typeof schema.ipBans.$inferSelect | null> {
  const [ban] = await db
    .select()
    .from(schema.ipBans)
    .where(and(eq(schema.ipBans.ipAddress, ipAddress), or(isNull(schema.ipBans.expiresAt), gt(schema.ipBans.expiresAt, new Date()))))
    .limit(1)
  return ban ?? null
}

export async function deleteIpBan(ipAddress: string): Promise<void> {
  await db.delete(schema.ipBans).where(eq(schema.ipBans.ipAddress, ipAddress))
}
