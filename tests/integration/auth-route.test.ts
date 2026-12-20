import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  enforceRateLimit: vi.fn(),
  authPost: vi.fn(),
  authGet: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ auth: {} }));
vi.mock("@/lib/rate-limit-service", () => ({
  enforceRateLimit: mocks.enforceRateLimit,
}));
vi.mock("better-auth/next-js", () => ({
  toNextJsHandler: () => ({
    GET: mocks.authGet,
    POST: mocks.authPost,
    PATCH: vi.fn(),
    PUT: vi.fn(),
    DELETE: vi.fn(),
  }),
}));

describe("auth API route rate limiting", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 429 with Retry-After when sign-in is rate limited", async () => {
    mocks.enforceRateLimit.mockResolvedValue({
      allowed: false,
      retryAfterSeconds: 42,
    });
    const { POST } = await import("@/app/api/auth/[...all]/route");

    const response = await POST(
      new Request("http://localhost/api/auth/sign-in/username", {
        method: "POST",
        headers: { "x-forwarded-for": "203.0.113.10" },
      }),
    );

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("42");
    expect(mocks.enforceRateLimit).toHaveBeenCalledWith({
      ruleName: "authLogin",
      identifier: "203.0.113.10",
    });
    expect(mocks.authPost).not.toHaveBeenCalled();
  });

  it("delegates to Better Auth when allowed and does not limit session reads", async () => {
    mocks.enforceRateLimit.mockResolvedValue({
      allowed: true,
      retryAfterSeconds: 0,
    });
    mocks.authPost.mockResolvedValue(new Response("ok", { status: 200 }));
    mocks.authGet.mockResolvedValue(new Response("session", { status: 200 }));
    const { GET, POST } = await import("@/app/api/auth/[...all]/route");

    const signUp = await POST(
      new Request("http://localhost/api/auth/sign-up/email", {
        method: "POST",
      }),
    );
    const session = await GET(
      new Request("http://localhost/api/auth/get-session"),
    );

    expect(signUp.status).toBe(200);
    expect(mocks.enforceRateLimit).toHaveBeenCalledWith({
      ruleName: "authSignup",
      identifier: "unknown",
    });
    expect(session.status).toBe(200);
    expect(mocks.enforceRateLimit).toHaveBeenCalledTimes(1);
  });
});
