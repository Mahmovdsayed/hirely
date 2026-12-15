import type { TranslationKey } from "@hirely/i18n/server/hirely-translator"
import type { ApiFailure, ApiResponseOptions, ApiResponseServiceInterface, ApiSuccess, ApiTranslateFn } from "@hirely/types/common/api-response"

export class ApiResponseService implements ApiResponseServiceInterface {
  payload<TSuccess extends boolean, TData extends Record<string, unknown> = Record<never, never>>(
    success: TSuccess,
    message: string,
    data?: TData
  ): TSuccess extends true ? ApiSuccess<TData> : ApiFailure<TData> {
    return {
      success,
      message,
      ...(data ?? {}),
    } as TSuccess extends true ? ApiSuccess<TData> : ApiFailure<TData>
  }

  send<TSuccess extends boolean, TData extends Record<string, unknown> = Record<never, never>>(
    success: TSuccess,
    message: string,
    data?: TData,
    options?: ApiResponseOptions
  ): Response {
    const headers = new Headers(options?.headers)
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json; charset=UTF-8")
    }

    return new Response(JSON.stringify(this.payload(success, message, data)), {
      status: options?.status ?? (success ? 200 : 400),
      headers,
    })
  }

  ok<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response {
    return this.send(true, t(messageKey), data, { status: 200 })
  }

  created<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response {
    return this.send(true, t(messageKey), data, { status: 201 })
  }

  updated<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response {
    return this.send(true, t(messageKey), data, { status: 200 })
  }

  deleted<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response {
    return this.send(true, t(messageKey), data, { status: 200 })
  }

  badRequest<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response {
    return this.send(false, t(messageKey), data, { status: 400 })
  }

  unauthorized<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response {
    return this.send(false, t(messageKey), data, { status: 401 })
  }

  paymentRequired<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response {
    return this.send(false, t(messageKey), data, { status: 402 })
  }

  forbidden<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response {
    return this.send(false, t(messageKey), data, { status: 403 })
  }

  notFound<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response {
    return this.send(false, t(messageKey), data, { status: 404 })
  }

  conflict<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response {
    return this.send(false, t(messageKey), data, { status: 409 })
  }

  unprocessableEntity<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response {
    return this.send(false, t(messageKey), data, { status: 422 })
  }

  tooManyRequests<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response {
    return this.send(false, t(messageKey), data, { status: 429 })
  }

  serverError<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response {
    return this.send(false, t(messageKey), data, { status: 500 })
  }

  serviceUnavailable<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response {
    return this.send(false, t(messageKey), data, { status: 503 })
  }
}

export const apiResponse = new ApiResponseService()
