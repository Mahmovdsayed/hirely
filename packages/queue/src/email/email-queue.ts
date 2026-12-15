import { redis } from "@hirely/redis"
import type { BetterAuthEmailJob } from "@hirely/types/email"

export const EMAIL_QUEUE_KEY = "hirely:queue:email"
export const EMAIL_PROCESSING_KEY = "hirely:queue:email:processing"

export class EmailQueue {
  public async enqueue(job: BetterAuthEmailJob): Promise<boolean> {
    if (!redis || redis.status !== "ready") return false
    await redis.lpush(EMAIL_QUEUE_KEY, JSON.stringify({ ...job, attempts: job.attempts ?? 0 }))
    return true
  }
}

export const emailQueue = new EmailQueue()
