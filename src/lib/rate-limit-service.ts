import { pool } from "@/db";
import {
  checkRateLimit,
  type RateLimitResult,
  type RateLimitStore,
} from "./rate-limit";
import {
  getGlobalAiDailyLimit,
  getRateLimitSecret,
  rateLimitRules,
  type RateLimitRuleName,
} from "./rate-limit-config";
import { createPostgresRateLimitStore } from "./rate-limit-postgres";

export type EnforceRateLimitOptions = {
  ruleName: RateLimitRuleName;
  identifier: string;
  store?: RateLimitStore;
  now?: Date;
  secret?: string;
};

export async function enforceRateLimit(
  options: EnforceRateLimitOptions,
): Promise<RateLimitResult> {
  const store = options.store ?? createPostgresRateLimitStore(pool);
  const baseRule = rateLimitRules[options.ruleName];
  const rule =
    options.ruleName === "aiGlobalDaily"
      ? { ...baseRule, limit: getGlobalAiDailyLimit() }
      : baseRule;

  return checkRateLimit({
    store,
    scope: options.ruleName,
    identifier: options.identifier,
    rule,
    secret: options.secret ?? getRateLimitSecret(),
    now: options.now,
  });
}
