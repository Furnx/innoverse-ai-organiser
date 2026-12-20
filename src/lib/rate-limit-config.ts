export type RateLimitRule = {
  limit: number;
  windowSeconds: number;
};

export const rateLimitRules = {
  aiGlobalDaily: { limit: 400, windowSeconds: 24 * 60 * 60 },
  noteProcessAccount: { limit: 20, windowSeconds: 10 * 60 },
  noteProcessDemo: { limit: 5, windowSeconds: 10 * 60 },
  askAccount: { limit: 15, windowSeconds: 10 * 60 },
  askDemo: { limit: 5, windowSeconds: 10 * 60 },
  authSignup: { limit: 5, windowSeconds: 60 * 60 },
  authLogin: { limit: 10, windowSeconds: 10 * 60 },
} as const satisfies Record<string, RateLimitRule>;

export type RateLimitRuleName = keyof typeof rateLimitRules;

export function getGlobalAiDailyLimit(): number {
  const configured = Number(process.env.AI_DAILY_LIMIT);
  if (Number.isInteger(configured) && configured > 0) {
    return configured;
  }
  return rateLimitRules.aiGlobalDaily.limit;
}

export function getRateLimitSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error(
      "BETTER_AUTH_SECRET is required to hash rate-limit identifiers.",
    );
  }
  return secret;
}
