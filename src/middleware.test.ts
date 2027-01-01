// The request guard formerly in middleware.ts now lives in proxy.ts (Next.js 16).
import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("./lib/seo/route-status", () => ({ resolveRouteStatus: async () => "ok" }));

import { proxy } from "./proxy";

describe("middleware", () => {
  it("redirects uppercase citizen identifiers to lowercase with a permanent redirect", async () => {
    const response = await proxy(new NextRequest("https://metarang.com/fa/citizens/HM-123"));

    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("https://metarang.com/fa/citizens/hm-123");
  });

  it("does not redirect an already lowercase citizen identifier", async () => {
    const response = await proxy(new NextRequest("https://metarang.com/fa/citizens/hm-123"));

    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("does not redirect unrelated paths", async () => {
    const response = await proxy(new NextRequest("https://metarang.com/en/articles/example"));

    expect(response.headers.get("x-middleware-next")).toBe("1");
  });
});
