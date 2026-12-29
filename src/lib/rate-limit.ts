export type RateLimitRule = {
  limit: number;
  windowMs: number;
};

export const RATE_LIMIT_RULES = {
  // Walking the gallery fetches one page at a time; allow bursts while still capping abuse.
  galleryPage: { limit: 60, windowMs: 60_000 },
  collectionSearch: { limit: 20, windowMs: 60_000 },
  publicApi: { limit: 30, windowMs: 60_000 },
} as const satisfies Record<string, RateLimitRule>;

export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number };

type Bucket = { count: number; resetAt: number };

/**
 * Fixed-window in-memory limiter. One instance per server process: it caps
 * abusive clients on a warm instance and bounds memory, but it is not a
 * distributed limiter across serverless instances.
 */
export function createRateLimiter(maxBuckets = 10_000) {
  const buckets = new Map<string, Bucket>();

  function evict(now: number) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
    // Still saturated with live buckets: drop the oldest entries to stay bounded.
    while (buckets.size >= maxBuckets) {
      const oldest = buckets.keys().next().value;
      if (oldest === undefined) break;
      buckets.delete(oldest);
    }
  }

  return {
    check(key: string, rule: RateLimitRule, now = Date.now()): RateLimitResult {
      if (buckets.size >= maxBuckets && !buckets.has(key)) evict(now);

      const bucket = buckets.get(key);
      if (!bucket || bucket.resetAt <= now) {
        buckets.set(key, { count: 1, resetAt: now + rule.windowMs });
        return { allowed: true };
      }
      if (bucket.count >= rule.limit) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
        };
      }
      bucket.count += 1;
      return { allowed: true };
    },
    reset() {
      buckets.clear();
    },
    size() {
      return buckets.size;
    },
  };
}

/** Vercel sets x-real-ip / x-forwarded-for from the connecting client. */
export function getClientIp(headers: { get(name: string): string | null }): string {
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || "unknown";
}
