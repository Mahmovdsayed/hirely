import { resolveLocale } from "../core/locale-utils"
import type { Locale } from "../core/locales"

export type MessageDictionary = Readonly<Record<string, unknown>>

export interface RequestLocaleContext {
  locale?: string
  requestLocale?: string | Promise<string | undefined>
}

export interface HirelyRequestConfig {
  locale: Locale
  messages?: MessageDictionary
}

export type MessageLoader = (locale: Locale) => MessageDictionary | Promise<MessageDictionary>

export function getRequestConfig(loadMessages?: MessageLoader) {
  return async ({ locale: providedLocale, requestLocale }: RequestLocaleContext = {}): Promise<HirelyRequestConfig> => {
    const locale = resolveLocale(providedLocale ?? (await requestLocale))
    const messages = loadMessages ? await loadMessages(locale) : undefined

    return messages === undefined ? { locale } : { locale, messages }
  }
}
