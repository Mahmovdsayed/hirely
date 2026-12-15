import { betterAuthEmailService } from "@hirely/email/services/better-auth-email.service"
import type { BetterAuthEmailJob } from "@hirely/types/email"
import { emailQueue } from "./email-queue"

export class AuthEmailQueueService {
  public async send(job: BetterAuthEmailJob): Promise<void> {
    try {
      if (await emailQueue.enqueue(job)) return
    } catch (error) {
      console.error("Could not queue Better Auth email; sending inline:", error)
    }

    await betterAuthEmailService.send(job.kind, job.to, job.url, job.locale)
  }
}

export const authEmailQueue = new AuthEmailQueueService()
