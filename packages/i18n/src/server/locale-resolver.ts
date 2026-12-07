import { defaultLocale } from "../core/config"
import { isValidLocale, resolveLocale } from "../core/locale-utils"
import type { Locale } from "../core/locales"

interface LanguagePreference {
  value: string
  quality: number
  order: number
}

function parseAcceptLanguage(header: string): LanguagePreference[] {
  return header
    .split(",")
    .map((part, order) => {
      const [value = "", ...parameters] = part.trim().split(";")
      const qualityParameter = parameters.find((parameter) => parameter.trim().startsWith("q="))
      const quality = qualityParameter ? Number(qualityParameter.trim().slice(2)) : 1
      return { value: value.trim(), quality, order }
    })
    .filter(({ value, quality }) => value !== "" && Number.isFinite(quality) && quality > 0 && quality <= 1)
    .sort((a, b) => b.quality - a.quality || a.order - b.order)
}

export function resolveRequestLocale(requestedLocale?: string | null, acceptLanguage?: string | null): Locale {
  if (requestedLocale) {
    const baseLanguage = requestedLocale.trim().replaceAll("_", "-").split("-")[0]?.toLowerCase()
    if (isValidLocale(baseLanguage)) return resolveLocale(requestedLocale)
  }

  if (acceptLanguage) {
    for (const preference of parseAcceptLanguage(acceptLanguage)) {
      const baseLanguage = preference.value.replaceAll("_", "-").split("-")[0]?.toLowerCase()
      if (isValidLocale(baseLanguage)) return resolveLocale(preference.value)
    }
  }

  return defaultLocale
}
