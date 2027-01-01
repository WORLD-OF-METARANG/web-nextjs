import { categoryIndexFor } from "./lib/seo/legacy-urls";
import { readdirSync } from "node:fs";
import { afterEach, describe, expect, it, vi, beforeEach } from "vitest";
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
    "/home-news.html/education",
    "/home-blogs.html/news/other",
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
    ["/undefined/education/category", 410],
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

describe("news and article addresses behind a broken prefix", () => {
  beforeEach(() => vi.stubGlobal("fetch", vi.fn()));

  it.each([
    ["/undefined/articles/categories/geometry/BL_10008", "/fa/articles/categories"],
    ["/&/news/categories/technology/news_10026", "/fa/news/categories"],
    ["/$/news/categories/digital-governance", "/fa/news/categories"],
    ["/about.html/news/categories/geometry/news_10009", "/fa/news/categories"],
    ["/home-news.html/articles", "/fa/articles/categories"],
    ["/about/news/categories/character-and-avatar", "/fa/news/categories"],
    ["/version/articles/categories/algorithms/BL_10041", "/fa/articles/categories"],
    ["/forgot-password/news/categories/metaverse-rang", "/fa/news/categories"],
  ])("redirects %s once to the section's categories", async (path, target) => {
    const response = await proxy(new NextRequest(`https://metarang.com${path}`));
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe(`https://metarang.com${target}`);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("stays a single hop on the www host", async () => {
    const response = await proxy(new NextRequest("https://www.metarang.com/undefined/news/categories/rang"));
    expect(response.headers.get("location")).toBe("https://metarang.com/fa/news/categories");
  });

  it.each([
    "/about/education/category/articles/digital-governance/L9tEW64WJP7OSSe",
    "/fa/news/categories/rang",
    "/unknown/news/categories/rang",
  ])("does not redirect %s to a category index", async (path) => {
    expect(categoryIndexFor(path)).toBeNull();
  });
});
