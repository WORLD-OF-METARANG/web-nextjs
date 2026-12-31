import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const resolveRouteStatus = vi.hoisted(() => vi.fn());
vi.mock("./lib/seo/route-status", () => ({ resolveRouteStatus }));

import { proxy } from "./proxy";

const request = (path: string, headers: Record<string, string> = {}) =>
  new NextRequest(`https://metarang.com${path}`, { headers });

afterEach(() => resolveRouteStatus.mockReset());

describe("proxy redirects and rejects", () => {
  it("redirects uppercase citizen identifiers to lowercase permanently", async () => {
    const response = await proxy(request("/fa/citizens/HM-123"));
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("https://metarang.com/fa/citizens/hm-123");
    expect(resolveRouteStatus).not.toHaveBeenCalled();
  });

  it.each([
    "/about.html",
    "/contact.html/calendar/753",
    "/home-news.html",
    "/home-blogs.html/news/categories/rang",
  ])("answers 410 for the removed page %s", async (path) => {
    const response = await proxy(request(path));
    expect(response.status).toBe(410);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(await response.text()).toContain('content="noindex"');
    expect(resolveRouteStatus).not.toHaveBeenCalled();
  });

  it.each(["/fa/about", "/fa/contact", "/about", "/en/about.html.bak"])(
    "does not treat %s as removed",
    async (path) => {
      resolveRouteStatus.mockResolvedValue("ok");
      await expect(proxy(request(path))).resolves.toMatchObject({ status: 200 });
    },
  );

  it("answers 404 for a junk prefix before /news", async () => {
    const response = await proxy(request("/undefined/news/categories/rang"));
    expect(response.status).toBe(404);
  });
});

describe("proxy status", () => {
  it.each([
    ["ok", 200, null],
    ["missing", 404, null],
    ["unavailable", 503, "300"],
  ])("%s -> %i and lets the page render", async (result, status, retryAfter) => {
    resolveRouteStatus.mockResolvedValue(result);
    const response = await proxy(request("/en/citizens/hm-123"));
    expect(response.status).toBe(status);
    expect(response.headers.get("retry-after")).toBe(retryAfter);
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
  });

  it("does not interfere when the check itself throws", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    resolveRouteStatus.mockRejectedValue(new Error("boom"));
    const response = await proxy(request("/en/citizens/hm-123"));
    expect(response.status).toBe(200);
  });

  it("skips in-app navigation and prefetch requests", async () => {
    await proxy(request("/en/citizens/hm-123", { "sec-fetch-dest": "empty" }));
    expect(resolveRouteStatus).not.toHaveBeenCalled();
  });
});
