/** Options shared by API rate-limit middleware implementations. */
export interface RateLimitOptions {
  /** Fixed-window duration in milliseconds. */
  windowMs: number
  /** Maximum requests allowed during the window. */
  max: number
  /** Remove successful requests from the counter after the response. */
  skipSuccessfulRequests?: boolean
  /** Remove failed requests from the counter after the response. */
  skipFailedRequests?: boolean
  /** Override the localized default rate-limit message. */
  message?: string
  /** HTTP error status to return when the limit is exceeded. */
  statusCode?: number
  /** Emit standard RateLimit-* headers. */
  standardHeaders?: boolean
  /** Emit legacy X-RateLimit-* headers. */
  legacyHeaders?: boolean
  /** Trust proxy IP headers instead of the direct connection IP. */
  trustProxyHeaders?: boolean
  /** Decide whether this request should count toward a limit. */
  shouldLimit?: (request: Request) => boolean
}
