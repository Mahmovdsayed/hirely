export interface SendEmailOptions {
  to: string | string[]
  subject: string
  html: string
  replyTo?: string | undefined
}

export interface EmailServiceInterface {
  sendEmail(options: SendEmailOptions): Promise<void>
}

export type Locale = "en" | "ar"
export type BetterAuthEmailKind = "verification" | "email-change" | "verified" | "password-reset" | "welcome"

export interface AuthEmailCopy {
  subject: string
  title: string
  body: string
  action: string
  footer: string
}

export interface BetterAuthEmailJob {
  kind: BetterAuthEmailKind
  to: string
  url: string
  locale?: Locale
  attempts?: number
}

export interface BetterAuthEmailServiceInterface {
  send(kind: BetterAuthEmailKind, to: string, url: string, locale?: Locale): Promise<void>
}
