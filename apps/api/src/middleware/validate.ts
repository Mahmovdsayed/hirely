import { createHirelyTranslator } from "@hirely/i18n/server/hirely-translator"
import { resolveServerLocale } from "@hirely/i18n/server/locale-resolver"
import { localizedZodError } from "@hirely/validations/errors/localized-zod-error"
import type { ZodType } from "@hirely/validations/types"
import type { Context } from "elysia"

export type ValidationTarget = "json" | "query" | "param" | "header"

function getTargetValue(context: Context, target: ValidationTarget): unknown {
  switch (target) {
    case "json":
      return context.body
    case "query":
      return context.query
    case "param":
      return context.params
    case "header":
      return Object.fromEntries(context.request.headers.entries())
  }
}

function setValidatedValue(context: Context, target: ValidationTarget, value: unknown): void {
  const contextKey = target === "json" ? "body" : target === "param" ? "params" : target === "header" ? "headers" : "query"
  Object.assign(context, { [contextKey]: value })
}

export function zValidate<S extends ZodType>(target: ValidationTarget, schema: S) {
  return async (context: Context): Promise<Response | void> => {
    const value = getTargetValue(context, target)
    const url = new URL(context.request.url)
    const locale = resolveServerLocale(url.searchParams.get("lang"), context.request.headers.get("x-lang"), context.request.headers.get("accept-language"))
    const result = schema.safeParse(value, { error: localizedZodError(locale) })

    if (!result.success) {
      const translate = createHirelyTranslator(locale)
      return new Response(
        JSON.stringify({
          success: false,
          message: translate("common.validationFailed"),
          errors: result.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        }),
        { status: 400, headers: { "Content-Type": "application/json; charset=UTF-8" } }
      )
    }

    setValidatedValue(context, target, result.data)
  }
}
