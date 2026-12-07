import { isValidLocale, resolveLocale } from "../core/locale-utils"
import type { Locale } from "../core/locales"

export const localePreferenceStorageKey = "hirely.locale"

type MaybePromise<T> = T | Promise<T>

export interface LocaleStorage {
  getItem(key: string): MaybePromise<string | null>
  setItem(key: string, value: string): MaybePromise<void>
  removeItem?(key: string): MaybePromise<void>
}

export async function readLocalePreference(storage: Pick<LocaleStorage, "getItem">, key = localePreferenceStorageKey): Promise<Locale | undefined> {
  const stored = await storage.getItem(key)
  return isValidLocale(stored) ? stored : undefined
}

export async function persistLocalePreference(storage: Pick<LocaleStorage, "setItem">, locale: string, key = localePreferenceStorageKey): Promise<Locale> {
  const resolved = resolveLocale(locale)
  await storage.setItem(key, resolved)
  return resolved
}
