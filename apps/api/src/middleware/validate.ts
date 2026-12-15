import { createHirelyTranslator } from "@hirely/i18n/server/hirely-translator"
import { resolveServerLocale } from "@hirely/i18n/server/locale-resolver"
import { localizedZodError } from "@hirely/validations/errors/localized-zod-error"
import type { ZodType } from "@hirely/validations/types"
import type { Context } from "elysia"
import { apiResponse } from "../utils/response"

export type ValidationTarget = "json" | "form" | "query" | "param" | "header"
export type ValidationSchemas = Partial<Record<ValidationTarget, ZodType>>

type TargetKey<T extends ValidationTarget> = T extends "json" | "form"
  ? "body"
  : T extends "param"
    ? "params"
    : T extends "header"
      ? "headers"
      : "query"

type SchemaOutput<S> = S extends ZodType<infer TOutput> ? TOutput : never

type TargetInput<T extends ValidationTarget, TOutput> = Record<TargetKey<T>, TOutput>

type SchemasInput<TSchemas extends ValidationSchemas> = {
  [K in keyof TSchemas & ValidationTarget as TargetKey<K>]: SchemaOutput<TSchemas[K]>
}

type BridgedHandler<TContext, TResult> = (
  context: Omit<TContext, "body" | "query" | "params" | "headers"> & {
    body: unknown
    query: Record<string, string | undefined>
    params: Record<string, string>
    headers: Record<string, string | undefined>
  }
) => TResult

async function getTargetValue(context: Context, target: ValidationTarget): Promise<unknown> {
  switch (target) {
    case "json":
      return context.body
    case "form": {
      if (context.body instanceof FormData) return Object.fromEntries(context.body.entries())
      if (context.body && typeof context.body === "object") return context.body
      const formData = await context.request.formData()
      return Object.fromEntries(formData.entries())
    }
    case "query":
      return context.query
    case "param":
      return context.params
    case "header":
      return Object.fromEntries(context.request.headers.entries())
  }
}

function setValidatedValue(context: Context, target: ValidationTarget, value: unknown): void {
  const contextKey = target === "json" || target === "form" ? "body" : target === "param" ? "params" : target === "header" ? "headers" : "query"
  Object.assign(context, { [contextKey]: value })
}

function createValidationHook(schemas: ValidationSchemas) {
  const entries = Object.entries(schemas).filter((entry): entry is [ValidationTarget, ZodType] => entry[1] !== undefined)

  return async (context: Context): Promise<Response | void> => {
    const url = new URL(context.request.url)
    const locale = resolveServerLocale(url.searchParams.get("lang"), context.request.headers.get("x-lang"), context.request.headers.get("accept-language"))
    const zodError = localizedZodError(locale)
    const errors: Array<{ target: ValidationTarget; path: string; message: string }> = []

    for (const [target, schema] of entries) {
      const value = await getTargetValue(context, target)
      const result = schema.safeParse(value, { error: zodError })

      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            target,
            path: issue.path.join("."),
            message: issue.message,
          })
        }
        continue
      }

      setValidatedValue(context, target, result.data)
    }

    if (errors.length > 0) {
      const translate = createHirelyTranslator(locale)
      return apiResponse.badRequest(translate, "common.validationFailed", { errors })
    }
  }
}

export function zValidate<S extends ZodType>(target: ValidationTarget, schema: S): (context: Context) => Promise<Response | void>
export function zValidate(schemas: ValidationSchemas): (context: Context) => Promise<Response | void>
export function zValidate<
  TTarget extends ValidationTarget,
  S extends ZodType,
  TContext extends { lang: unknown; t: unknown; request: Request } & TargetInput<TTarget, SchemaOutput<S>>,
  TResult,
>(
  target: TTarget,
  schema: S,
  handler: (context: TContext) => TResult
): readonly [{ beforeHandle: (context: Context) => Promise<Response | void> }, BridgedHandler<TContext, TResult>]
export function zValidate<
  TSchemas extends ValidationSchemas,
  TContext extends { lang: unknown; t: unknown; request: Request } & SchemasInput<TSchemas>,
  TResult,
>(
  schemas: TSchemas,
  handler: (context: TContext) => TResult
): readonly [{ beforeHandle: (context: Context) => Promise<Response | void> }, BridgedHandler<TContext, TResult>]
export function zValidate<TContext, TResult>(
  targetOrSchemas: ValidationTarget | ValidationSchemas,
  schemaOrHandler?: ZodType | ((context: TContext) => TResult),
  maybeHandler?: (context: TContext) => TResult
) {
  const isSingleTarget = typeof targetOrSchemas === "string"
  const schemas: ValidationSchemas = isSingleTarget ? { [targetOrSchemas]: schemaOrHandler as ZodType } : targetOrSchemas
  const handler = (isSingleTarget ? maybeHandler : schemaOrHandler) as ((context: TContext) => TResult) | undefined

  const beforeHandle = createValidationHook(schemas)
  if (!handler) return beforeHandle
  return [{ beforeHandle }, handler as unknown as BridgedHandler<TContext, TResult>] as const
}
