import type { Pool } from "pg";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  checkRateLimit,
  getRateLimitWindowStart,
  hashRateLimitIdentifier,
  type RateLimitStore,
} from "@/lib/rate-limit";
import {
  getGlobalAiDailyLimit,
  rateLimitRules,
} from "@/lib/rate-limit-config";
import { createPostgresRateLimitStore } from "@/lib/rate-limit-postgres";

class MemoryRateLimitStore implements RateLimitStore {
  readonly increments = new Map<string, number>();

  async increment(bucketKey: string, windowStart: Date): Promise<number> {
    const key = `${bucketKey}|${windowStart.toISOString()}`;
    const next = (this.increments.get(key) ?? 0) + 1;
    this.increments.set(key, next);
    return next;
  }
}

const SECRET = "test-secret";

describe("rate limiting", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("allows requests up to the limit and blocks after it", async () => {
    const store = new MemoryRateLimitStore();
    const rule = { limit: 3, windowSeconds: 60 };
    const now = new Date("2026-12-20T10:00:15.000Z");

    const first = await checkRateLimit({
      store,
      scope: "ai",
      identifier: "user-1",
      rule,
      secret: SECRET,
      now,
    });
    const second = await checkRateLimit({
      store,
      scope: "ai",
      identifier: "user-1",
      rule,
      secret: SECRET,
      now,
    });
    const third = await checkRateLimit({
      store,
      scope: "ai",
      identifier: "user-1",
      rule,
      secret: SECRET,
      now,
    });
    const fourth = await checkRateLimit({
      store,
      scope: "ai",
      identifier: "user-1",
      rule,
      secret: SECRET,
      now,
    });

    expect(first).toMatchObject({
      allowed: true,
      count: 1,
      remaining: 2,
      retryAfterSeconds: 0,
    });
    expect(second.allowed).toBe(true);
    expect(third).toMatchObject({ allowed: true, count: 3, remaining: 0 });
    expect(fourth).toMatchObject({
      allowed: false,
      count: 4,
      remaining: 0,
      retryAfterSeconds: 45,
    });
    expect(fourth.resetAt.toISOString()).toBe("2026-12-20T10:01:00.000Z");
  });

  it("resets in the next time window", async () => {
    const store = new MemoryRateLimitStore();
    const rule = { limit: 1, windowSeconds: 60 };

    const first = await checkRateLimit({
      store,
      scope: "ai",
      identifier: "user-1",
      rule,
      secret: SECRET,
      now: new Date("2026-12-20T10:00:15.000Z"),
    });
    const blocked = await checkRateLimit({
      store,
      scope: "ai",
      identifier: "user-1",
      rule,
      secret: SECRET,
      now: new Date("2026-12-20T10:00:45.000Z"),
    });
    const nextWindow = await checkRateLimit({
      store,
      scope: "ai",
      identifier: "user-1",
      rule,
      secret: SECRET,
      now: new Date("2026-12-20T10:01:01.000Z"),
    });

    expect(first.allowed).toBe(true);
    expect(blocked.allowed).toBe(false);
    expect(nextWindow).toMatchObject({ allowed: true, count: 1 });
  });

  it("shares counters by scope and identifier and isolates different keys", async () => {
    const store = new MemoryRateLimitStore();
    const rule = { limit: 2, windowSeconds: 600 };
    const now = new Date("2026-12-20T10:00:00.000Z");

    await checkRateLimit({
      store,
      scope: "noteProcessDemo",
      identifier: "203.0.113.10",
      rule,
      secret: SECRET,
      now,
    });
    const second = await checkRateLimit({
      store,
      scope: "noteProcessDemo",
      identifier: "203.0.113.10",
      rule,
      secret: SECRET,
      now,
    });
    const otherScope = await checkRateLimit({
      store,
      scope: "askDemo",
      identifier: "203.0.113.10",
      rule,
      secret: SECRET,
      now,
    });
    const otherIdentifier = await checkRateLimit({
      store,
      scope: "noteProcessDemo",
      identifier: "203.0.113.11",
      rule,
      secret: SECRET,
      now,
    });

    expect(second).toMatchObject({ allowed: true, count: 2 });
    expect(otherScope).toMatchObject({ allowed: true, count: 1 });
    expect(otherIdentifier).toMatchObject({ allowed: true, count: 1 });

    const keys = [...store.increments.keys()];
    expect(keys.some((key) => key.includes("203.0.113.10"))).toBe(false);
  });

  it("hashes identifiers deterministically with HMAC and never returns the raw value", () => {
    const first = hashRateLimitIdentifier("203.0.113.10", SECRET);
    const second = hashRateLimitIdentifier("203.0.113.10", SECRET);
    const differentSecret = hashRateLimitIdentifier("203.0.113.10", "other");

    expect(first).toBe(second);
    expect(first).not.toBe(differentSecret);
    expect(first).toHaveLength(32);
    expect(first).not.toContain("203.0.113.10");
  });

  it("floors the window start to the requested duration", () => {
    expect(
      getRateLimitWindowStart(
        new Date("2026-12-20T10:07:45.123Z"),
        600,
      ).toISOString(),
    ).toBe("2026-12-20T10:00:00.000Z");
    expect(
      getRateLimitWindowStart(
        new Date("2026-12-20T10:07:45.123Z"),
        86400,
      ).toISOString(),
    ).toBe("2026-12-20T00:00:00.000Z");
  });

  it("uses the Postgres atomic upsert for shared serverless counters", async () => {
    const query = vi.fn().mockResolvedValue({ rows: [{ count: 2 }] });
    const pool = { query } as unknown as Pool;
    const store = createPostgresRateLimitStore(pool);
    const windowStart = new Date("2026-12-20T10:00:00.000Z");

    const count = await store.increment("ai:hashed-key", windowStart);

    expect(count).toBe(2);
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining("ON CONFLICT (bucket, window_start)"),
      ["ai:hashed-key", windowStart],
    );
  });

  it("configures a global daily budget below the Gemini free-tier limit", () => {
    expect(rateLimitRules.aiGlobalDaily.limit).toBeLessThan(500);
    expect(getGlobalAiDailyLimit()).toBe(rateLimitRules.aiGlobalDaily.limit);

    vi.stubEnv("AI_DAILY_LIMIT", "250");
    expect(getGlobalAiDailyLimit()).toBe(250);

    vi.stubEnv("AI_DAILY_LIMIT", "not-a-number");
    expect(getGlobalAiDailyLimit()).toBe(rateLimitRules.aiGlobalDaily.limit);
  });
});
