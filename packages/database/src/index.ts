import { drizzle } from "drizzle-orm/neon-http"
import { defineRelations } from "drizzle-orm/relations"
import { requireEnv } from "@hirely/env"
import * as schema from "./schema/index"

const databaseUrl = requireEnv("DATABASE_URL")

const relations = defineRelations(schema, () => ({}))

export const db = drizzle(databaseUrl, { relations })
export type Database = typeof db
export { schema }
