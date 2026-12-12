import { createHirelyTranslator } from "@hirely/i18n/server/hirely-translator"
import { resolveServerLocale } from "@hirely/i18n/server/locale-resolver"
import { localizedZodError } from "@hirely/validations/errors/localized-zod-error"
import { Elysia } from "elysia"

export const i18nMiddleware = new Elysia({ name: "hirely-i18n" }).derive("global", ({ request }) => {
  const url = new URL(request.url)
  const lang = resolveServerLocale(url.searchParams.get("lang"), request.headers.get("x-lang"), request.headers.get("accept-language"))

  return {
    lang,
    t: createHirelyTranslator(lang),
    zodError: localizedZodError(lang),
  }
})
