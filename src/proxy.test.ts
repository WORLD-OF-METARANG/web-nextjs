import { readdirSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const resolveRouteStatus = vi.hoisted(() => vi.fn());
vi.mock("./lib/seo/route-status", () => ({ resolveRouteStatus }));

import { config, proxy } from "./proxy";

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
    "/about.html/something",
    "/contact.html/calendar/753",
    "/home-news.html/news",
    "/home-blogs.html/news/categories/rang",
  ])("answers 410 for the removed page %s", async (path) => {
    const response = await proxy(request(path));
    expect(response.status).toBe(410);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(await response.text()).toContain('content="noindex"');
    expect(resolveRouteStatus).not.toHaveBeenCalled();
  });

  it.each([
    ["/about.html", "/fa/about"],
    ["/contact.html", "/fa/contact"],
    ["/home-news.html", "/fa/news"],
    ["/home-blogs.html", "/fa/articles"],
  ])("moves %s to %s in one permanent redirect", async (from, to) => {
    const response = await proxy(request(from));
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe(`https://metarang.com${to}`);
  });

  it.each(["/fa/about", "/fa/contact", "/en/about.html.bak"])(
    "does not treat %s as removed",
    async (path) => {
      resolveRouteStatus.mockResolvedValue("ok");
      await expect(proxy(request(path))).resolves.toMatchObject({ status: 200 });
    },
  );

  it.each([
    ["/undefined/news/categories/rang", 410],
    ["/xx/news/categories/rang", 404],
  ])("rejects the junk prefix in %s", async (path, status) => {
    await expect(proxy(request(path))).resolves.toMatchObject({ status });
  });

  it("redirects a known section without a language in one hop", async () => {
    const response = await proxy(request("/about"));
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("https://metarang.com/fa/about");
  });

  it("never runs on any file shipped in public/", () => {
    const matcher = new RegExp(`^${config.matcher[0]}$`);
    const files = readdirSync("public", { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => `${entry.parentPath.replace(/^public/, "")}/${entry.name}`);
    expect(files.filter((file) => matcher.test(file))).toEqual([]);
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
