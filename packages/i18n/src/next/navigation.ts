import { routing, type HirelyRoutingConfig } from "./routing"
import type { Locale } from "../core/locales"

export function createNavigation<T>(nextIntlCreateNavigation: (config: HirelyRoutingConfig) => T): T {
  return nextIntlCreateNavigation(routing)
}

export function getLocalizedPathname(pathname: string, locale: Locale): string {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`
  return path === "/" ? `/${locale}` : `/${locale}${path}`
}
