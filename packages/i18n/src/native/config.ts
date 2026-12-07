import { defaultLocale } from "../core/config"
import { locales } from "../core/locales"
import { resolveLocale } from "../core/locale-utils"
import type { Locale } from "../core/locales"

export interface NativeI18nConfig {
  lng: Locale
  fallbackLng: Locale
  supportedLngs: Locale[]
  resources?: Readonly<Record<string, unknown>>
  interpolation: { escapeValue: false }
}

export interface NativeI18nOptions {
  locale?: string
  resources?: Readonly<Record<string, unknown>>
}

/** Returns i18next-compatible options without importing or initializing i18next. */
export function configureNativeI18n(options: NativeI18nOptions = {}): NativeI18nConfig {
  const config: NativeI18nConfig = {
    lng: resolveLocale(options.locale),
    fallbackLng: defaultLocale,
    supportedLngs: [...locales],
    interpolation: { escapeValue: false },
  }

  if (options.resources) config.resources = options.resources
  return config
}

export function resolveDeviceLocale(languageTags: readonly string[]): Locale {
  for (const languageTag of languageTags) {
    const locale = resolveLocale(languageTag, "en")
    const baseLanguage = languageTag.trim().replaceAll("_", "-").split("-")[0]?.toLowerCase()
    if (baseLanguage === locale) return locale
  }

  return defaultLocale
}
