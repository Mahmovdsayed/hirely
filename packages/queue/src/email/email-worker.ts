import { redis } from "@hirely/redis"
import type { BetterAuthEmailJob } from "@hirely/types/email"
import { betterAuthEmailService } from "@hirely/email/services/better-auth-email.service"
import { EMAIL_PROCESSING_KEY, EMAIL_QUEUE_KEY } from "./email-queue"

const MAX_ATTEMPTS = 3
const BLOCK_SECONDS = 5
const WORKER_LOCK_KEY = "hirely:queue:email:worker-lock"
const WORKER_LOCK_MS = 30_000
const RENEW_LOCK_SCRIPT = "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('pexpire', KEYS[1], ARGV[2]) else return 0 end"
const RELEASE_LOCK_SCRIPT = "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end"

export class EmailWorker {
  private running = false
  private leader = false
  private workerRedis: NonNullable<typeof redis> | undefined
  private lockToken = globalThis.crypto.randomUUID()
  private lockRenewal: ReturnType<typeof setInterval> | undefined

  public async start(): Promise<void> {
    if (this.running || !redis) return

    this.running = true
    this.workerRedis = redis.duplicate({ maxRetriesPerRequest: null })
    this.workerRedis.on("error", (error: Error) => {
      console.error(`[email-worker] Redis error: ${error.message}`)
    })

    try {
      await this.workerRedis.connect()
      void this.run()
      console.info(`[email-worker] Started; acquiring leader lease (key=${WORKER_LOCK_KEY}, ttl=${WORKER_LOCK_MS}ms)`)
    } catch (error) {
      this.running = false
      console.error("[email-worker] Failed to start:", error)
      this.workerRedis.disconnect()
      this.workerRedis = undefined
    }
  }

  public async stop(): Promise<void> {
    this.running = false
    this.leader = false
    if (this.lockRenewal) clearInterval(this.lockRenewal)
    if (this.workerRedis) {
      await this.workerRedis.eval(RELEASE_LOCK_SCRIPT, 1, WORKER_LOCK_KEY, this.lockToken).catch(() => undefined)
    }
    this.workerRedis?.disconnect()
    this.workerRedis = undefined
  }

  private async run(): Promise<void> {
    while (this.running && this.workerRedis) {
      try {
        const acquired = await this.workerRedis.set(WORKER_LOCK_KEY, this.lockToken, "PX", WORKER_LOCK_MS, "NX")
        if (acquired !== "OK") {
          await new Promise((resolve) => setTimeout(resolve, 5_000))
          continue
        }

        this.leader = true
        console.info(`[email-worker] Acquired leader lease; polling queue=${EMAIL_QUEUE_KEY}`)
        this.lockRenewal = setInterval(() => {
          void this.renewLock()
        }, WORKER_LOCK_MS / 3)
        await this.recoverProcessingJobs()
        await this.processJobs()
        if (this.lockRenewal) clearInterval(this.lockRenewal)
        this.lockRenewal = undefined
        await this.workerRedis.eval(RELEASE_LOCK_SCRIPT, 1, WORKER_LOCK_KEY, this.lockToken)
      } catch (error) {
        if (this.running) {
          console.error("[email-worker] Worker loop failed:", error)
          await new Promise((resolve) => setTimeout(resolve, 1_000))
        }
      } finally {
        this.leader = false
      }
    }
  }

  private async renewLock(): Promise<void> {
    if (!this.workerRedis || !this.leader) return
    try {
      const renewed = await this.workerRedis.eval(RENEW_LOCK_SCRIPT, 1, WORKER_LOCK_KEY, this.lockToken, WORKER_LOCK_MS)
      if (renewed !== 1) this.leader = false
    } catch (error) {
      this.leader = false
      console.error("[email-worker] Lost Redis leader lease:", error)
    }
  }

  private async recoverProcessingJobs(): Promise<void> {
    if (!this.workerRedis) return

    let recovered = 0
    while (this.running && this.leader && (await this.workerRedis.rpoplpush(EMAIL_PROCESSING_KEY, EMAIL_QUEUE_KEY))) {
      recovered += 1
    }

    if (recovered > 0) {
      console.warn(`[email-worker] Recovered ${recovered} interrupted job(s) from ${EMAIL_PROCESSING_KEY} back to ${EMAIL_QUEUE_KEY}`)
    }
  }

  private async processJobs(): Promise<void> {
    while (this.running && this.leader && this.workerRedis) {
      try {
        const payload = await this.workerRedis.brpoplpush(EMAIL_QUEUE_KEY, EMAIL_PROCESSING_KEY, BLOCK_SECONDS)
        if (!payload) continue

        try {
          const job = JSON.parse(payload) as BetterAuthEmailJob
          await betterAuthEmailService.send(job.kind, job.to, job.url, job.locale)
          await this.workerRedis.lrem(EMAIL_PROCESSING_KEY, 1, payload)
        } catch (error) {
          await this.retryOrDiscard(payload, error)
        }
      } catch (error) {
        if (this.running) {
          console.error(`[email-worker] Failed while reading queue ${EMAIL_QUEUE_KEY}:`, error)
          await new Promise((resolve) => setTimeout(resolve, 1_000))
        }
      }
    }
  }

  private async retryOrDiscard(payload: string, error: unknown): Promise<void> {
    if (!this.workerRedis) return

    let job: BetterAuthEmailJob
    try {
      job = JSON.parse(payload) as BetterAuthEmailJob
    } catch {
      await this.workerRedis.lrem(EMAIL_PROCESSING_KEY, 1, payload)
      console.error("Discarded invalid email job:", error)
      return
    }

    const attempts = (job.attempts ?? 0) + 1
    await this.workerRedis.lrem(EMAIL_PROCESSING_KEY, 1, payload)
    if (attempts < MAX_ATTEMPTS) {
      await this.workerRedis.lpush(EMAIL_QUEUE_KEY, JSON.stringify({ ...job, attempts }))
      console.warn(`Email delivery failed; retrying (attempt ${attempts + 1}/${MAX_ATTEMPTS}):`, error)
      return
    }

    console.error("Email delivery failed after all retries:", error)
  }
}

export const emailWorker = new EmailWorker()
