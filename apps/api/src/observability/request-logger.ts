import { Elysia } from "elysia"

const requestStartedAt = new WeakMap<Request, number>()

function getStatus(responseValue: unknown, status: number | string | undefined): number {
  if (responseValue instanceof Response) return responseValue.status
  return typeof status === "number" ? status : 200
}

function style(value: string, color: number): string {
  return process.stdout.isTTY ? `\u001b[${color}m${value}\u001b[0m` : value
}

const columnWidths = { method: 8, path: 36, status: 6, duration: 11, cache: 7 }

function cell(value: string, width: number): string {
  const visibleValue = value.replace(/\u001b\[[0-9;]*m/g, "")
  const padded = visibleValue.padEnd(width).slice(0, width)
  return value.startsWith("\u001b[") ? `${value}\u001b[0m${" ".repeat(Math.max(0, width - visibleValue.length))}` : padded
}

let tableHeaderPrinted = false

function printRequestRow(row: { method: string; path: string; status: string; duration: string; cache: string }): void {
  const { method, path, status, duration, cache } = row
  const { method: methodWidth, path: pathWidth, status: statusWidth, duration: durationWidth, cache: cacheWidth } = columnWidths

  if (!tableHeaderPrinted && process.stdout.isTTY) {
    console.info(`┌${"─".repeat(methodWidth + 2)}┬${"─".repeat(pathWidth + 2)}┬${"─".repeat(statusWidth + 2)}┬${"─".repeat(durationWidth + 2)}┬${"─".repeat(cacheWidth + 2)}┐`)
    console.info(`│ ${cell("METHOD", methodWidth)} │ ${cell("PATH", pathWidth)} │ ${cell("STATUS", statusWidth)} │ ${cell("DURATION", durationWidth)} │ ${cell("CACHE", cacheWidth)} │`)
    console.info(`├${"─".repeat(methodWidth + 2)}┼${"─".repeat(pathWidth + 2)}┼${"─".repeat(statusWidth + 2)}┼${"─".repeat(durationWidth + 2)}┼${"─".repeat(cacheWidth + 2)}┤`)
    tableHeaderPrinted = true
  }

  if (!process.stdout.isTTY) {
    console.info(`${method.padEnd(methodWidth)} ${path} ${status} ${duration} ${cache}`)
    return
  }

  console.info(`│ ${cell(method, methodWidth)} │ ${cell(path, pathWidth)} │ ${cell(status, statusWidth)} │ ${cell(duration, durationWidth)} │ ${cell(cache, cacheWidth)} │`)
}

export const requestLogger = new Elysia({ name: "hirely-request-logger" })
  .onRequest(({ request }) => {
    requestStartedAt.set(request, performance.now())
  })
  .onAfterResponse("global", ({ request, responseValue, set }) => {
    const startedAt = requestStartedAt.get(request)
    requestStartedAt.delete(request)

    const url = new URL(request.url)
    const status = getStatus(responseValue, set.status)
    const cache = (responseValue instanceof Response ? responseValue.headers.get("X-Cache") : null) ?? set.headers["X-Cache"] ?? "NONE"
    const statusColor = status >= 500 ? 31 : status >= 400 ? 33 : 32
    const cacheColor = cache === "HIT" ? 32 : cache === "MISS" ? 33 : cache === "BYPASS" ? 35 : 90
    const row = {
      method: style(request.method, 36),
      path: url.pathname,
      status: style(String(status), statusColor),
      duration: `${startedAt === undefined ? "?" : (performance.now() - startedAt).toFixed(2)} ms`,
      cache: style(String(cache), cacheColor),
    }

    printRequestRow(row)
  })
