import { sql } from "drizzle-orm"
import { check, pgTable, text, timestamp, uniqueIndex, uuid, varchar, vector } from "drizzle-orm/pg-core"
import { generateId } from "../id"
import { user } from "./auth"

export const profile = pgTable("profile", {
  id: uuid("id").primaryKey().$defaultFn(generateId),
  userId: uuid("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  phone: varchar("phone", { length: 32 }),
  image: text("image"),
  headline: varchar("headline", { length: 180 }),
  bio: text("bio"),
  location: varchar("location", { length: 160 }),
  gender: varchar("gender", { length: 6, enum: ["female", "male"] }),
  website: text("website"),
  embedding: vector("embedding", { dimensions: 4096 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => [
  uniqueIndex("profile_user_id_idx").on(table.userId),
  check("profile_gender_check", sql`${table.gender} IS NULL OR ${table.gender} IN ('female', 'male')`),
])

