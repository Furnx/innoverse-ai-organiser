import { describe, expect, it } from "vitest";
import { getAuthRateLimitRuleName } from "@/lib/auth-route-rate-limit";

describe("auth route rate limit mapping", () => {
  it("maps sign-up and sign-in routes to their rate limit rules", () => {
    expect(getAuthRateLimitRuleName("/api/auth/sign-up/email")).toBe(
      "authSignup",
    );
    expect(getAuthRateLimitRuleName("/api/auth/sign-in/username")).toBe(
      "authLogin",
    );
    expect(getAuthRateLimitRuleName("/api/auth/sign-in/email")).toBe(
      "authLogin",
    );
  });

  it("does not rate limit session reads or unrelated routes", () => {
    expect(getAuthRateLimitRuleName("/api/auth/get-session")).toBeNull();
    expect(getAuthRateLimitRuleName("/api/notes")).toBeNull();
  });
});
