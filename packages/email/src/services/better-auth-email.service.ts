import { emailService } from "@hirely/email/services/email.service"
import { renderBetterAuthEmail } from "@hirely/email/templates/better-auth"
import type { BetterAuthEmailKind, BetterAuthEmailServiceInterface, Locale } from "@hirely/types/email"

export class BetterAuthEmailService implements BetterAuthEmailServiceInterface {
  public async send(kind: BetterAuthEmailKind, to: string, url: string, locale: Locale = "en"): Promise<void> {
    const template = renderBetterAuthEmail(kind, url, locale)
    await emailService.sendEmail({ to, ...template })
  }
}

export const betterAuthEmailService = new BetterAuthEmailService()
