export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 30;
export const PASSCODE_MIN_LENGTH = 8;
export const PASSCODE_MAX_LENGTH = 128;

const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]*[a-z0-9]$/;

export type UsernameValidationResult =
  | { ok: true; username: string }
  | { ok: false; error: string };

export function normalizeUsername(input: string): string {
  return input.trim().toLowerCase();
}

export function validateUsernameInput(input: string): UsernameValidationResult {
  const username = normalizeUsername(input);

  if (username.length < USERNAME_MIN_LENGTH) {
    return {
      ok: false,
      error: `Username must be at least ${USERNAME_MIN_LENGTH} characters.`,
    };
  }

  if (username.length > USERNAME_MAX_LENGTH) {
    return {
      ok: false,
      error: `Username must be ${USERNAME_MAX_LENGTH} characters or fewer.`,
    };
  }

  if (!USERNAME_PATTERN.test(username)) {
    return {
      ok: false,
      error:
        "Username can use letters, numbers, dots, underscores and hyphens, and must start and end with a letter or number.",
    };
  }

  return { ok: true, username };
}

export function validatePasscodeInput(passcode: string): string | null {
  if (passcode.length < PASSCODE_MIN_LENGTH) {
    return `Passcode must be at least ${PASSCODE_MIN_LENGTH} characters.`;
  }

  if (passcode.length > PASSCODE_MAX_LENGTH) {
    return `Passcode must be ${PASSCODE_MAX_LENGTH} characters or fewer.`;
  }

  return null;
}

export function syntheticEmailForUsername(username: string): string {
  return `${username}@users.invalid`;
}
