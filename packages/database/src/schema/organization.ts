import { index, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core"
import { generateId } from "../id"
import { user } from "./auth"

export const organization = pgTable("organization", {
  id: uuid("id").primaryKey().$defaultFn(generateId),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  logo: text("logo"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at"),
})

export const member = pgTable("member", {
  id: uuid("id").primaryKey().$defaultFn(generateId),
  organizationId: uuid("organization_id").notNull().references(() => organization.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("member"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [index("member_organization_id_idx").on(table.organizationId), index("member_user_id_idx").on(table.userId)])

export const invitation = pgTable("invitation", {
  id: uuid("id").primaryKey().$defaultFn(generateId),
  organizationId: uuid("organization_id").notNull().references(() => organization.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  role: text("role").notNull(),
  status: text("status").notNull().default("pending"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  inviterId: uuid("inviter_id").notNull().references(() => user.id, { onDelete: "cascade" }),
}, (table) => [index("invitation_organization_id_idx").on(table.organizationId), index("invitation_email_idx").on(table.email)])
