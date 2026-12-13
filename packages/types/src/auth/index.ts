import type { Locale } from "@hirely/i18n/core/types"

export type signUpInput = {
  email: string
  password: string
  firstName: string
  lastName: string
}

export type signInInput = {
  email: string
  password: string
}

export interface AuthServiceInterface {
  signUp(input: signUpInput, lang: Locale): Promise<void>
  signIn(input: signInInput, lang: Locale): Promise<void>
  signOut(): Promise<void>
  refreshToken(): Promise<void>
}
