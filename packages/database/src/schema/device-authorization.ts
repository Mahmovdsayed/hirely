import { index, integer, pgTable, text, timestamp, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core"
import { generateId } from "../id"
import { user } from "./auth"

export const deviceCode = pgTable("device_code", {
  id: text("id").primaryKey().$defaultFn(generateId),
  deviceCode: varchar("device_code", { length: 191 }).notNull(),
  userCode: varchar("user_code", { length: 191 }).notNull(),
  userId: uuid("user_id").references(() => user.id, { onDelete: "cascade" }),
  clientId: text("client_id"),
  scope: text("scope"),
  status: text("status").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  lastPolledAt: timestamp("last_polled_at"),
  pollingInterval: integer("polling_interval"),
}, (table) => [
  uniqueIndex("device_code_value_idx").on(table.deviceCode),
  uniqueIndex("device_code_user_value_idx").on(table.userCode),
  index("device_code_user_id_idx").on(table.userId),
])
