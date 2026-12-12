import { defaultLocale } from "../core/config"
import { isValidLocale, resolveLocale } from "../core/locale-utils"
import { locales, type Locale } from "../core/locales"

export const SUPPORTED_LANGS = locales
export const DEFAULT_LANG: Locale = defaultLocale
export type Lang = Locale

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

function isSupportedLanguageTag(value?: string | null): boolean {
  if (!value) return false
  const language = value.trim().replaceAll("_", "-").split("-")[0]?.toLowerCase()
  return isValidLocale(language)
}

export function resolveServerLocale(
  queryLanguage?: string | null,
  languageHeader?: string | null,
  acceptLanguage?: string | null,
): Locale {
  const explicitLanguage = [queryLanguage, languageHeader].find(isSupportedLanguageTag)
  return resolveRequestLocale(explicitLanguage, acceptLanguage)
}
