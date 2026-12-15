import type { createHirelyTranslator, TranslationKey } from "@hirely/i18n/server/hirely-translator"

export type ApiTranslateFn = ReturnType<typeof createHirelyTranslator>

export type ApiSuccess<TData extends Record<string, unknown> = Record<never, never>> = {
  success: true
  message: string
} & TData

export type ApiFailure<TData extends Record<string, unknown> = Record<never, never>> = {
  success: false
  message: string
} & TData

export type ApiResponse<TData extends Record<string, unknown> = Record<never, never>> = ApiSuccess<TData> | ApiFailure<TData>

export interface ApiResponseOptions {
  status?: number
  headers?: HeadersInit
}

export interface ApiResponseServiceInterface {
  payload<TSuccess extends boolean, TData extends Record<string, unknown> = Record<never, never>>(
    success: TSuccess,
    message: string,
    data?: TData
  ): TSuccess extends true ? ApiSuccess<TData> : ApiFailure<TData>
  send<TSuccess extends boolean, TData extends Record<string, unknown> = Record<never, never>>(
    success: TSuccess,
    message: string,
    data?: TData,
    options?: ApiResponseOptions
  ): Response
  ok<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response
  created<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response
  updated<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response
  deleted<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response
  badRequest<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response
  unauthorized<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response
  paymentRequired<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response
  forbidden<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response
  notFound<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response
  conflict<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response
  unprocessableEntity<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response
  tooManyRequests<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response
  serverError<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response
  serviceUnavailable<TData extends Record<string, unknown> = Record<never, never>>(t: ApiTranslateFn, messageKey: TranslationKey, data?: TData): Response
}
