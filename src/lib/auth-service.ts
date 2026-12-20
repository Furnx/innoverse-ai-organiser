import {
  syntheticEmailForUsername,
  validatePasscodeInput,
  validateUsernameInput,
} from "./auth-validation";
import type { RateLimitStore } from "./rate-limit";
import { enforceRateLimit } from "./rate-limit-service";

export type AuthActionResult =
  | { ok: true }
  | { ok: false; error: string; retryAfterSeconds?: number };

type CommonDeps = {
  store?: RateLimitStore;
  now?: Date;
  secret?: string;
};

export async function signUpWithUsernamePasscode(
  input: {
    username: string;
    passcode: string;
    confirmPasscode: string;
    ip: string;
    signUpEmail: (body: {
      email: string;
      name: string;
      password: string;
      username: string;
    }) => Promise<unknown>;
  } & CommonDeps,
): Promise<AuthActionResult> {
  const limit = await enforceRateLimit({
    ruleName: "authSignup",
    identifier: input.ip,
    store: input.store,
    now: input.now,
    secret: input.secret,
  });

  if (!limit.allowed) {
    return {
      ok: false,
      error: `Too many sign-up attempts. Try again in ${limit.retryAfterSeconds} seconds.`,
      retryAfterSeconds: limit.retryAfterSeconds,
    };
  }

  const usernameResult = validateUsernameInput(input.username);
  if (!usernameResult.ok) {
    return { ok: false, error: usernameResult.error };
  }

  const passcodeError = validatePasscodeInput(input.passcode);
  if (passcodeError) {
    return { ok: false, error: passcodeError };
  }

  if (input.passcode !== input.confirmPasscode) {
    return { ok: false, error: "Passcodes do not match." };
  }

  try {
    await input.signUpEmail({
      email: syntheticEmailForUsername(usernameResult.username),
      name: usernameResult.username,
      password: input.passcode,
      username: usernameResult.username,
    });
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Could not create account. That username may already be taken.",
    };
  }
}

export async function signInWithUsernamePasscode(
  input: {
    username: string;
    passcode: string;
    ip: string;
    signInUsername: (body: {
      username: string;
      password: string;
    }) => Promise<unknown>;
  } & CommonDeps,
): Promise<AuthActionResult> {
  const limit = await enforceRateLimit({
    ruleName: "authLogin",
    identifier: input.ip,
    store: input.store,
    now: input.now,
    secret: input.secret,
  });

  if (!limit.allowed) {
    return {
      ok: false,
      error: `Too many sign-in attempts. Try again in ${limit.retryAfterSeconds} seconds.`,
      retryAfterSeconds: limit.retryAfterSeconds,
    };
  }

  if (!input.username.trim() || !input.passcode) {
    return { ok: false, error: "Enter your username and passcode." };
  }

  try {
    await input.signInUsername({
      username: input.username.trim().toLowerCase(),
      password: input.passcode,
    });
    return { ok: true };
  } catch {
    return { ok: false, error: "Incorrect username or passcode." };
  }
}
