import { Locale } from "@hirely/i18n/core/types"
import { AuthServiceInterface, signInInput, signUpInput } from "@hirely/types/auth"

class AuthService implements AuthServiceInterface {
  async signUp(input: signUpInput, lang: Locale): Promise<void> {}
  async signIn(input: signInInput): Promise<void> {}
  async signOut(): Promise<void> {}
  async refreshToken(): Promise<void> {}
}
