import { describe, expect, it, vi } from "vitest";
import type { RateLimitStore } from "@/lib/rate-limit";
import { rateLimitRules } from "@/lib/rate-limit-config";
import {
  signInWithUsernamePasscode,
  signUpWithUsernamePasscode,
} from "@/lib/auth-service";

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
const NOW = new Date("2026-12-20T10:00:00.000Z");

describe("auth service", () => {
  it("signs up with a normalised username and synthetic email", async () => {
    const store = new MemoryRateLimitStore();
    const signUpEmail = vi.fn().mockResolvedValue({ ok: true });

    const result = await signUpWithUsernamePasscode({
      username: "  Alex_Dev ",
      passcode: "correct-horse",
      confirmPasscode: "correct-horse",
      ip: "203.0.113.10",
      signUpEmail,
      store,
      secret: SECRET,
      now: NOW,
    });

    expect(result).toEqual({ ok: true });
    expect(signUpEmail).toHaveBeenCalledWith({
      email: "alex_dev@users.invalid",
      name: "alex_dev",
      password: "correct-horse",
      username: "alex_dev",
    });
    expect([...store.increments.keys()].some((key) => key.includes("203.0.113.10"))).toBe(false);
  });

  it("rejects invalid sign-up inputs without calling auth", async () => {
    const signUpEmail = vi.fn();

    const badUsername = await signUpWithUsernamePasscode({
      username: "ab",
      passcode: "correct-horse",
      confirmPasscode: "correct-horse",
      ip: "203.0.113.10",
      signUpEmail,
      store: new MemoryRateLimitStore(),
      secret: SECRET,
      now: NOW,
    });
    const shortPasscode = await signUpWithUsernamePasscode({
      username: "alex",
      passcode: "short",
      confirmPasscode: "short",
      ip: "203.0.113.11",
      signUpEmail,
      store: new MemoryRateLimitStore(),
      secret: SECRET,
      now: NOW,
    });
    const mismatch = await signUpWithUsernamePasscode({
      username: "alex",
      passcode: "correct-horse",
      confirmPasscode: "different-horse",
      ip: "203.0.113.12",
      signUpEmail,
      store: new MemoryRateLimitStore(),
      secret: SECRET,
      now: NOW,
    });

    expect(badUsername.ok).toBe(false);
    expect(shortPasscode).toEqual({
      ok: false,
      error: "Passcode must be at least 8 characters.",
    });
    expect(mismatch).toEqual({ ok: false, error: "Passcodes do not match." });
    expect(signUpEmail).not.toHaveBeenCalled();
  });

  it("returns a friendly error when the auth provider rejects sign-up", async () => {
    const signUpEmail = vi.fn().mockRejectedValue(new Error("taken"));

    const result = await signUpWithUsernamePasscode({
      username: "alex",
      passcode: "correct-horse",
      confirmPasscode: "correct-horse",
      ip: "203.0.113.10",
      signUpEmail,
      store: new MemoryRateLimitStore(),
      secret: SECRET,
      now: NOW,
    });

    expect(result).toEqual({
      ok: false,
      error: "Could not create account. That username may already be taken.",
    });
  });

  it("blocks sign-up attempts after the configured limit", async () => {
    const store = new MemoryRateLimitStore();
    const signUpEmail = vi.fn().mockResolvedValue({ ok: true });
    const limit = rateLimitRules.authSignup.limit;

    for (let attempt = 0; attempt < limit; attempt += 1) {
      const result = await signUpWithUsernamePasscode({
        username: `alex${attempt}`,
        passcode: "correct-horse",
        confirmPasscode: "correct-horse",
        ip: "203.0.113.10",
        signUpEmail,
        store,
        secret: SECRET,
        now: NOW,
      });
      expect(result.ok).toBe(true);
    }

    const blocked = await signUpWithUsernamePasscode({
      username: "alex-extra",
      passcode: "correct-horse",
      confirmPasscode: "correct-horse",
      ip: "203.0.113.10",
      signUpEmail,
      store,
      secret: SECRET,
      now: NOW,
    });

    expect(blocked).toMatchObject({
      ok: false,
      retryAfterSeconds: 3600,
    });
    expect(signUpEmail).toHaveBeenCalledTimes(limit);
  });

  it("signs in with normalised username and returns a generic error for bad credentials", async () => {
    const success = vi.fn().mockResolvedValue({ ok: true });
    const ok = await signInWithUsernamePasscode({
      username: "  Alex_Dev ",
      passcode: "correct-horse",
      ip: "203.0.113.20",
      signInUsername: success,
      store: new MemoryRateLimitStore(),
      secret: SECRET,
      now: NOW,
    });

    expect(ok).toEqual({ ok: true });
    expect(success).toHaveBeenCalledWith({
      username: "alex_dev",
      password: "correct-horse",
    });

    const failure = await signInWithUsernamePasscode({
      username: "alex_dev",
      passcode: "wrong",
      ip: "203.0.113.21",
      signInUsername: vi.fn().mockRejectedValue(new Error("bad password")),
      store: new MemoryRateLimitStore(),
      secret: SECRET,
      now: NOW,
    });

    expect(failure).toEqual({
      ok: false,
      error: "Incorrect username or passcode.",
    });
  });

  it("blocks sign-in attempts after the configured limit", async () => {
    const store = new MemoryRateLimitStore();
    const signInUsername = vi.fn().mockRejectedValue(new Error("bad"));
    const limit = rateLimitRules.authLogin.limit;

    for (let attempt = 0; attempt < limit; attempt += 1) {
      await signInWithUsernamePasscode({
        username: "alex",
        passcode: "wrong-passcode",
        ip: "203.0.113.30",
        signInUsername,
        store,
        secret: SECRET,
        now: NOW,
      });
    }

    const blocked = await signInWithUsernamePasscode({
      username: "alex",
      passcode: "wrong-passcode",
      ip: "203.0.113.30",
      signInUsername,
      store,
      secret: SECRET,
      now: NOW,
    });

    expect(blocked).toMatchObject({
      ok: false,
      retryAfterSeconds: 600,
    });
    expect(signInUsername).toHaveBeenCalledTimes(limit);
  });
});
