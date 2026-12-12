import { env } from "@hirely/env"
import { app } from "./app"

app.listen(env.PORT)

console.info(`Hirely API listening at ${app.server?.hostname}:${app.server?.port}`)
