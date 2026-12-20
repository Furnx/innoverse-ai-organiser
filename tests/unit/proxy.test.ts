import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { config, proxy } from "@/proxy";

describe("proxy", () => {
  it("redirects signed-out requests for the app shell to login", () => {
    const response = proxy(new NextRequest("http://localhost/app"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost/login");
  });

  it("only runs for the protected app routes", () => {
    expect(config.matcher).toContain("/app/:path*");
    expect(config.matcher.some((route) => route.startsWith("/login"))).toBe(
      false,
    );
  });
});
