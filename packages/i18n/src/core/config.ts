import type { Locale } from "./locales"

export const defaultLocale: Locale = "en"

export function getDefaultLocale(): Locale {
  return defaultLocale
}
