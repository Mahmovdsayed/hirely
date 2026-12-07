import { defaultLocale } from "../core/config"
import { locales } from "../core/locales"
import type { Locale } from "../core/locales"

export interface HirelyRoutingConfig {
  locales: readonly Locale[]
  defaultLocale: Locale
  localePrefix: "always" | "as-needed" | "never"
  localeDetection: boolean
}

export const routing: HirelyRoutingConfig = {
  locales,
  defaultLocale,
  localePrefix: "always",
  localeDetection: true,
}

export function createRoutingConfig(overrides: Partial<Pick<HirelyRoutingConfig, "localePrefix" | "localeDetection">> = {}): HirelyRoutingConfig {
  return { ...routing, ...overrides }
}
