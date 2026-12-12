import { createTranslator, type TranslationValues } from "./translator"
import { ar } from "./locales/ar"
import { en } from "./locales/en"
import type { Locale } from "../core/locales"

const dictionaries = { en, ar }

type DotPaths<T> = T extends object
  ? {
      [K in keyof T & string]: T[K] extends string ? K : T[K] extends object ? `${K}.${DotPaths<T[K]>}` : K
    }[keyof T & string]
  : never

export type TranslationKey = DotPaths<typeof en>

export function createHirelyTranslator(locale: Locale) {
  const translate = createTranslator(dictionaries[locale], locale)
  return (key: TranslationKey, values?: TranslationValues): string => translate(key, values)
}
