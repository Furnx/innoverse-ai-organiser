export type AuthRateLimitRuleName = "authLogin" | "authSignup";

export function getAuthRateLimitRuleName(
  pathname: string,
): AuthRateLimitRuleName | null {
  if (pathname === "/api/auth/sign-up/email") {
    return "authSignup";
  }

  if (
    pathname === "/api/auth/sign-in/username" ||
    pathname === "/api/auth/sign-in/email"
  ) {
    return "authLogin";
  }

  return null;
}
