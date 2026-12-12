/** Options shared by API cache middleware implementations. */
export interface CacheOptions {
  /** Logical namespace for cache keys, such as `api-root` or `jobs-list`. */
  keyPrefix: string
  /** Cache lifetime in seconds. */
  ttl?: number
  /** Include a normalized query string in the cache key. Defaults to true. */
  includeQuery?: boolean
  /** Decide whether a request is eligible for caching. */
  shouldCache?: (request: Request) => boolean
}
