import { boolean, index, integer, pgTable, text, timestamp, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core"
import { generateId } from "../id"

export const user = pgTable(
  "user",
  {
    id: uuid("id").primaryKey().$defaultFn(generateId),
    displayName: varchar("display_name", { length: 255 }).notNull(),
    username: varchar("username", { length: 50 }).unique(),
    displayUsername: varchar("display_username", { length: 50 }),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    lastLoginMethod: text("last_login_method"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .$onUpdate(() => new Date()),
    role: text("role", { enum: ["organization", "freelancer", "client"] }).notNull().default("freelancer"),
    banned: boolean("banned").notNull().default(false),
    banReason: text("ban_reason"),
    banExpiresAt: timestamp("ban_expires_at"),
  },
  (table) => [uniqueIndex("user_email_idx").on(table.email), uniqueIndex("users_username_idx").on(table.username), index("users_created_at_idx").on(table.createdAt)]
)

export const session = pgTable(
  "session",
  {
    id: uuid("id").primaryKey().$defaultFn(generateId),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .$onUpdate(() => new Date()),
    ipAddress: text("ip_address"),
    rememberMe: boolean("remember_me").default(false).notNull(),
    revoked: boolean("revoked").default(false).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true, mode: "date" }),
    lastActivityAt: timestamp("last_activity_at", {
      withTimezone: true,
      mode: "date",
    })
      .defaultNow()
      .notNull(),
    deviceId: uuid("device_id").references(() => devices.id, {
      onDelete: "set null",
    }),
    activeOrganizationId: uuid("active_organization_id"),
    userAgent: text("user_agent"),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_user_id_idx").on(table.userId)]
)

export const account = pgTable(
  "account",
  {
    id: uuid("id").primaryKey().$defaultFn(generateId),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("accounts_provider_account_idx").on(table.providerId, table.accountId),
    index("account_user_id_idx").on(table.userId),
    index("accounts_provider_id_idx").on(table.providerId),
  ]
)

export const verification = pgTable(
  "verification",
  {
    id: uuid("id").primaryKey().$defaultFn(generateId),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)]
)

export const devices = pgTable(
  "devices",
  {
    id: uuid("id").primaryKey().$defaultFn(generateId),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    fingerprint: text("fingerprint").notNull(),
    name: varchar("name", { length: 255 }),
    browser: varchar("browser", { length: 100 }),
    os: varchar("os", { length: 100 }),
    platform: varchar("platform", { length: 100 }),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true, mode: "date" }).defaultNow().notNull(),
    lastIp: varchar("last_ip", { length: 45 }),
    trusted: boolean("trusted").default(false).notNull(),
    trustedAt: timestamp("trusted_at", { withTimezone: true, mode: "date" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("devices_user_fingerprint_idx").on(table.userId, table.fingerprint),
    index("devices_user_id_idx").on(table.userId),
    index("devices_fingerprint_idx").on(table.fingerprint),
    index("devices_trusted_idx").on(table.trusted),
  ]
)

export const loginHistory = pgTable(
  "login_history",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    email: varchar("email", { length: 255 }).notNull(),
    ipAddress: varchar("ip_address", { length: 45 }).notNull(),
    country: varchar("country", { length: 100 }),
    city: varchar("city", { length: 100 }),
    browser: varchar("browser", { length: 100 }),
    os: varchar("os", { length: 100 }),
    platform: varchar("platform", { length: 100 }),
    method: varchar("method", { length: 50 }).notNull(),
    success: boolean("success").notNull(),
    failureReason: text("failure_reason"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).defaultNow().notNull(),
  },
  (table) => [
    index("login_history_user_id_idx").on(table.userId),
    index("login_history_email_idx").on(table.email),
    index("login_history_ip_address_idx").on(table.ipAddress),
    index("login_history_success_idx").on(table.success),
    index("login_history_created_at_idx").on(table.createdAt),
  ]
)

export const passkeys = pgTable(
  "passkeys",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }),
    credentialId: text("credential_id").notNull(),
    publicKey: text("public_key").notNull(),
    counter: integer("counter").default(0).notNull(),
    deviceType: varchar("device_type", { length: 64 }).notNull(),
    backedUp: boolean("backed_up").default(false).notNull(),
    transports: text("transports"),
    aaguid: varchar("aaguid", { length: 36 }),
    lastUsedAt: timestamp("last_used_at", { withTimezone: true, mode: "date" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [uniqueIndex("passkeys_credential_id_idx").on(table.credentialId), index("passkeys_user_id_idx").on(table.userId)]
)
