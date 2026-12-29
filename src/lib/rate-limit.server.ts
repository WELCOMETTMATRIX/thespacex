import { getRequestHeaders } from "@tanstack/react-start/server";
import {
  createRateLimiter,
  getClientIp,
  type RateLimitResult,
  type RateLimitRule,
} from "./rate-limit";

const limiter = createRateLimiter();

/** Rate limits a TanStack Start server function call by client IP. */
export function enforceServerFnRateLimit(scope: string, rule: RateLimitRule): RateLimitResult {
  const headers = getRequestHeaders();
  return limiter.check(`${scope}:${getClientIp(headers)}`, rule);
}

/** Rate limits a route handler request by client IP. */
export function enforceRequestRateLimit(
  request: Request,
  scope: string,
  rule: RateLimitRule,
): RateLimitResult {
  return limiter.check(`${scope}:${getClientIp(request.headers)}`, rule);
}
