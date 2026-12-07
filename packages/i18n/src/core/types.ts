export type Direction = "ltr" | "rtl"

export interface LocaleConfig {
  code: string
  nativeName: string
  direction: Direction
  formattingLocale: string
}

export type Locale = import("./locales").Locale
export type LocaleInput = string | null | undefined
