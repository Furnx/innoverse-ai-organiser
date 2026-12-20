import { createHmac } from "node:crypto";
import type { RateLimitRule } from "./rate-limit-config";

export interface RateLimitStore {
  increment(bucketKey: string, windowStart: Date): Promise<number>;
}

export type RateLimitResult = {
  allowed: boolean;
  count: number;
  limit: number;
  remaining: number;
  resetAt: Date;
  retryAfterSeconds: number;
};

export function hashRateLimitIdentifier(
  identifier: string,
  secret: string,
): string {
  return createHmac("sha256", secret)
    .update(identifier)
    .digest("hex")
    .slice(0, 32);
}

export function getRateLimitWindowStart(
  now: Date,
  windowSeconds: number,
): Date {
  const windowMs = windowSeconds * 1000;
  return new Date(Math.floor(now.getTime() / windowMs) * windowMs);
}

export async function checkRateLimit(options: {
  store: RateLimitStore;
  scope: string;
  identifier: string;
  rule: RateLimitRule;
  secret: string;
  now?: Date;
}): Promise<RateLimitResult> {
  const now = options.now ?? new Date();
  const windowStart = getRateLimitWindowStart(now, options.rule.windowSeconds);
  const bucketKey = `${options.scope}:${hashRateLimitIdentifier(
    options.identifier,
    options.secret,
  )}`;
  const count = await options.store.increment(bucketKey, windowStart);
  const allowed = count <= options.rule.limit;
  const resetAt = new Date(
    windowStart.getTime() + options.rule.windowSeconds * 1000,
  );
  const retryAfterSeconds = allowed
    ? 0
    : Math.max(1, Math.ceil((resetAt.getTime() - now.getTime()) / 1000));

  return {
    allowed,
    count,
    limit: options.rule.limit,
    remaining: Math.max(0, options.rule.limit - count),
    resetAt,
    retryAfterSeconds,
  };
}
