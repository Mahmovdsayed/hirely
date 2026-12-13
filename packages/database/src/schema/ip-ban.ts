import { index, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core"

export const ipBans = pgTable("ip_bans", {
  ipAddress: varchar("ip_address", { length: 45 }).primaryKey(),
  reason: text("reason"),
  bannedAt: timestamp("banned_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }),
  bannedBy: text("banned_by"),
}, (table) => [index("ip_bans_expires_at_idx").on(table.expiresAt)])
