import { defaultLocale } from "../core/config"
import { getLocaleConfig } from "../core/locale-utils"
import type { Locale } from "../core/locales"

export type TranslationDictionary = Readonly<Record<string, unknown>>
export type TranslationValues = Readonly<Record<string, string | number | boolean | Date>>

function findMessage(dictionary: TranslationDictionary, key: string): unknown {
  return key.split(".").reduce<unknown>((current, segment) => {
    if (typeof current !== "object" || current === null) return undefined
    return (current as Record<string, unknown>)[segment]
  }, dictionary)
}

export function createTranslator(dictionary: TranslationDictionary, locale: Locale = defaultLocale): (key: string, values?: TranslationValues) => string {
  const formattingLocale = getLocaleConfig(locale).formattingLocale

  return (key, values = {}) => {
    const message = findMessage(dictionary, key)
    if (typeof message !== "string") return key

    return message.replace(/\{([\w.-]+)\}/g, (placeholder, name: string) => {
      const value = values[name]
      if (value === undefined) return placeholder
      if (value instanceof Date) return new Intl.DateTimeFormat(formattingLocale).format(value)
      return String(value)
    })
  }
}
