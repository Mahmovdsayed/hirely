import type { Direction, Locale } from "../core"
import type { TranslationKey, TranslationSchema } from "./hirely-translator"
import type { TranslationValues } from "./translator"

export type SupportedLocale = Locale
export type TextDirection = Direction

export type NestedKeyOf<ObjectType extends object> = {
  [Key in keyof ObjectType & string]: ObjectType[Key] extends object
    ? `${Key}` | `${Key}.${NestedKeyOf<ObjectType[Key]>}`
    : `${Key}`
}[keyof ObjectType & string]

export type TranslateParams = TranslationValues
export type TranslateFunction = (key: TranslationKey, params?: TranslateParams) => string

export interface FormatterHelpers {
  formatDate: (date: Date | number | string, options?: Intl.DateTimeFormatOptions) => string
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string
  formatCurrency: (value: number, currency?: string, options?: Intl.NumberFormatOptions) => string
  formatRelativeTime: (value: number, unit: Intl.RelativeTimeFormatUnit, options?: Intl.RelativeTimeFormatOptions) => string
}

export interface I18nContext {
  locale: SupportedLocale
  direction: TextDirection
  isRtl: boolean
  t: TranslateFunction
  formatter: FormatterHelpers
}

export type { TranslationKey, TranslationSchema }
