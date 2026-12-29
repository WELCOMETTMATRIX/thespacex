import { describe, expect, test } from "vitest";
import { createRateLimiter, getClientIp } from "./rate-limit";

const rule = { limit: 3, windowMs: 60_000 };

describe("rate limiter", () => {
  test("allows requests up to the limit, then blocks with a retry hint", () => {
    const limiter = createRateLimiter();
    const t0 = 1_000_000;
    expect(limiter.check("k", rule, t0)).toEqual({ allowed: true });
    expect(limiter.check("k", rule, t0 + 1000)).toEqual({ allowed: true });
    expect(limiter.check("k", rule, t0 + 2000)).toEqual({ allowed: true });
    const blocked = limiter.check("k", rule, t0 + 3000);
    expect(blocked.allowed).toBe(false);
    if (!blocked.allowed) expect(blocked.retryAfterSeconds).toBe(57);
  });

  test("resets after the window elapses", () => {
    const limiter = createRateLimiter();
    const t0 = 1_000_000;
    for (let i = 0; i < rule.limit; i++) limiter.check("k", rule, t0);
    expect(limiter.check("k", rule, t0 + 1000).allowed).toBe(false);
    expect(limiter.check("k", rule, t0 + rule.windowMs).allowed).toBe(true);
  });

  test("tracks clients independently", () => {
    const limiter = createRateLimiter();
    const t0 = 1_000_000;
    for (let i = 0; i < rule.limit; i++) limiter.check("a", rule, t0);
    expect(limiter.check("a", rule, t0).allowed).toBe(false);
    expect(limiter.check("b", rule, t0).allowed).toBe(true);
  });

  test("keeps memory bounded when many keys appear", () => {
    const limiter = createRateLimiter(5);
    const t0 = 1_000_000;
    for (let i = 0; i < 50; i++) limiter.check(`client-${i}`, rule, t0);
    expect(limiter.size()).toBeLessThanOrEqual(5);
  });

  test("extracts the client IP from proxy headers", () => {
    expect(getClientIp(new Headers({ "x-real-ip": "203.0.113.9" }))).toBe("203.0.113.9");
    expect(getClientIp(new Headers({ "x-forwarded-for": "198.51.100.4, 10.0.0.1" }))).toBe(
      "198.51.100.4",
    );
    expect(getClientIp(new Headers())).toBe("unknown");
  });
});
