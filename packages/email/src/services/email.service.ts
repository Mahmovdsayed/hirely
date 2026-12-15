import type { SendEmailOptions, EmailServiceInterface } from "@hirely/types/email"
import { mailFrom, transporter } from "../email"

export class EmailService implements EmailServiceInterface {
  public async sendEmail(options: SendEmailOptions): Promise<void> {
    await transporter.sendMail({
      from: mailFrom,
      to: options.to,
      subject: options.subject,
      html: options.html,
      replyTo: options.replyTo,
    })
  }
}

export const emailService = new EmailService()
