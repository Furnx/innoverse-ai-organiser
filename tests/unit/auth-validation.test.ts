import { describe, expect, it } from "vitest";
import {
  normalizeUsername,
  syntheticEmailForUsername,
  validatePasscodeInput,
  validateUsernameInput,
} from "@/lib/auth-validation";

describe("auth validation", () => {
  it("normalises usernames by trimming and lowercasing", () => {
    expect(normalizeUsername("  Alex_Dev  ")).toBe("alex_dev");
  });

  it("accepts valid usernames and returns the normalised value", () => {
    expect(validateUsernameInput("  Alex_Dev  ")).toEqual({
      ok: true,
      username: "alex_dev",
    });
    expect(validateUsernameInput("sam.plan-1")).toEqual({
      ok: true,
      username: "sam.plan-1",
    });
  });

  it("rejects usernames that are too short, too long or contain bad characters", () => {
    expect(validateUsernameInput("ab").ok).toBe(false);
    expect(validateUsernameInput("a".repeat(31)).ok).toBe(false);
    expect(validateUsernameInput("alex dev").ok).toBe(false);
    expect(validateUsernameInput("-alex").ok).toBe(false);
    expect(validateUsernameInput("alex@example.com").ok).toBe(false);
  });

  it("checks passcode length", () => {
    expect(validatePasscodeInput("12345678")).toBeNull();
    expect(validatePasscodeInput("short")).toMatch(/at least 8/);
    expect(validatePasscodeInput("a".repeat(129))).toMatch(/128/);
  });

  it("builds a private placeholder email from the username", () => {
    expect(syntheticEmailForUsername("sam.plan")).toBe(
      "sam.plan@users.invalid",
    );
  });
});
