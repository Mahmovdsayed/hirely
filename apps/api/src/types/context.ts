import type { auth } from "@hirely/auth/server/auth"
import type { Locale } from "@hirely/i18n/core/locales"
import type { ApiTranslateFn } from "@hirely/types/common/api-response"

export type TranslateFn = ApiTranslateFn
export type AuthSession = typeof auth.$Infer.Session

export interface RouteInput<TBody = never, TQuery = never, TParams = never> {
  body?: TBody
  query?: TQuery
  params?: TParams
}

type SelectedInputs<T> = {
  [K in keyof T as [T[K]] extends [never] ? never : K]-?: Exclude<T[K], undefined>
}

export type PublicContext<T extends RouteInput<unknown, unknown, unknown> = Record<never, never>> = {
  lang: Locale
  t: ApiTranslateFn
  request: Request
} & SelectedInputs<T>

export type AuthContext<T extends RouteInput<unknown, unknown, unknown> = Record<never, never>> = PublicContext<T> & {
  authSession: AuthSession
}
