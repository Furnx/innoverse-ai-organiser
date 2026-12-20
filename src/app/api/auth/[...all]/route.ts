import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getAuthRateLimitRuleName } from "@/lib/auth-route-rate-limit";
import { getClientIp } from "@/lib/request-ip";
import { enforceRateLimit } from "@/lib/rate-limit-service";

const handlers = toNextJsHandler(auth);

export async function GET(request: Request): Promise<Response> {
  return handlers.GET(request);
}

export async function POST(request: Request): Promise<Response> {
  const ruleName = getAuthRateLimitRuleName(new URL(request.url).pathname);

  if (ruleName) {
    const result = await enforceRateLimit({
      ruleName,
      identifier: getClientIp(request.headers),
    });

    if (!result.allowed) {
      return NextResponse.json(
        { message: "Too many attempts. Try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(result.retryAfterSeconds) },
        },
      );
    }
  }

  return handlers.POST(request);
}

export const PATCH = handlers.PATCH;
export const PUT = handlers.PUT;
export const DELETE = handlers.DELETE;
