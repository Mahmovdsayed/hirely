import { defaultLocale } from "./config"
import { getLocaleConfig } from "./locale-utils"
import type { Locale } from "./locales"

export function formatDate(value: Date | number, locale: Locale = defaultLocale, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(getLocaleConfig(locale).formattingLocale, options).format(value)
}

export function formatNumber(value: number, locale: Locale = defaultLocale, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(getLocaleConfig(locale).formattingLocale, options).format(value)
}

export function formatCurrency(value: number, currency: string, locale: Locale = defaultLocale, options?: Omit<Intl.NumberFormatOptions, "style" | "currency">): string {
  return new Intl.NumberFormat(getLocaleConfig(locale).formattingLocale, {
    ...options,
    style: "currency",
    currency,
  }).format(value)
}

export function formatRelativeTime(value: number, unit: Intl.RelativeTimeFormatUnit, locale: Locale = defaultLocale, options?: Intl.RelativeTimeFormatOptions): string {
  return new Intl.RelativeTimeFormat(getLocaleConfig(locale).formattingLocale, options).format(value, unit)
}
