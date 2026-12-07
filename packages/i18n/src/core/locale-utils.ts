import { defaultLocale } from "./config"
import { localeConfigs, locales, type Locale } from "./locales"
import type { LocaleConfig, LocaleInput } from "./types"

export function isValidLocale(locale: unknown): locale is Locale {
  return typeof locale === "string" && locales.includes(locale as Locale)
}

export function resolveLocale(candidate: LocaleInput, fallback: Locale = defaultLocale): Locale {
  if (typeof candidate !== "string" || candidate.trim() === "") return fallback

  const normalized = candidate.trim().replaceAll("_", "-").toLowerCase()
  const exactMatch = locales.find((locale) => normalized === locale)
  if (exactMatch) return exactMatch

  const language = normalized.split("-")[0]
  return isValidLocale(language) ? language : fallback
}

export function getLocaleConfig(locale: LocaleInput = defaultLocale): LocaleConfig {
  return localeConfigs[resolveLocale(locale)]
}
