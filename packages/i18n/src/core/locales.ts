import type { LocaleConfig } from "./types"

const localeConfigMap = {
  en: {
    code: "en",
    nativeName: "English",
    direction: "ltr",
    formattingLocale: "en-US",
  },
  ar: {
    code: "ar",
    nativeName: "العربية",
    direction: "rtl",
    formattingLocale: "ar-EG",
  },
} as const satisfies Record<string, LocaleConfig>

export type Locale = keyof typeof localeConfigMap
export const locales = Object.freeze(Object.keys(localeConfigMap)) as readonly Locale[]
export const localeConfigs: Readonly<Record<Locale, LocaleConfig>> = localeConfigMap
