import { describe, expect, it } from "vitest";
import { resolveFlatNewsOutcome, resolveFlatNewsRedirect } from "./news-resolver";
import { resolveEducationVideoOutcome, resolveEducationVideoRedirect } from "./education-redirect";
import robots, { SITEMAP_URLS } from "../../app/robots";
import { buildStaticLanguageAlternates } from "./alternates";

describe("Static hreflang alternates", () => {
  it("uses only active API locales and emits x-default only when Persian is active", () => {
    expect(buildStaticLanguageAlternates("/calendar", [
      { code: "fa" }, { code: "en" }, { code: "ar" }, { code: "ru" },
      { code: "zh" }, { code: "ja" }, { code: "tr" }, { code: "inactive" },
    ])).toEqual({
      "fa-IR": "https://metarang.com/fa/calendar",
      "en-US": "https://metarang.com/en/calendar",
      ar: "https://metarang.com/ar/calendar",
      ru: "https://metarang.com/ru/calendar",
      "zh-CN": "https://metarang.com/zh/calendar",
      ja: "https://metarang.com/ja/calendar",
      tr: "https://metarang.com/tr/calendar",
      "x-default": "https://metarang.com/fa/calendar",
    });
  });

  it("does not invent alternate locales when the API fallback contains only fa/en", () => {
    expect(buildStaticLanguageAlternates("", [{ code: "fa" }, { code: "en" }])).toEqual({
      "fa-IR": "https://metarang.com/fa",
      "en-US": "https://metarang.com/en",
      "x-default": "https://metarang.com/fa",
    });
  });

  it("does not add x-default when Persian is not active", () => {
    expect(buildStaticLanguageAlternates("/about", [{ code: "en" }, { code: "ar" }])).toEqual({
      "en-US": "https://metarang.com/en/about",
      ar: "https://metarang.com/ar/about",
    });
  });
});

describe("Typed SEO Resolvers (503 vs 404) & robots.txt Consistency", () => {
  it("News resolver: returns 301 on RESOLVED, 503 + Retry-After on UPSTREAM_TEMPORARY_ERROR, 404 on CONFIRMED_NOT_FOUND (never 410)", async () => {
    const okRes = await resolveFlatNewsRedirect("fa", "metarang-launch", "https://metarang.com", async () => ({
      status: "found",
      record: { slug: "metarang-launch", categorySlug: "ecosystem" },
    }));
    expect(okRes.status).toBe(301);
    expect(okRes.headers.get("location")).toBe("https://metarang.com/fa/news/categories/ecosystem/metarang-launch");

    const errOutcome = await resolveFlatNewsOutcome("fa", "transient-slug", async () => ({
      status: "temporary_error",
      reason: "supabase_timeout",
    }));
    expect(errOutcome.kind).toBe("UPSTREAM_TEMPORARY_ERROR");

    const errRes = await resolveFlatNewsRedirect("fa", "transient-slug", "https://metarang.com", async () => {
      throw new Error("ECONNRESET");
    });
    expect(errRes.status).toBe(503);
    expect(errRes.headers.get("Retry-After")).toBe("60");
    expect(errRes.headers.get("Cache-Control")).toBe("no-store");

    const missingRes = await resolveFlatNewsRedirect("fa", "confirmed-missing", "https://metarang.com", async () => ({
      status: "not_found",
      reason: "slug_not_in_authoritative_store",
    }));
    expect(missingRes.status).toBe(404);
    expect(missingRes.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
  });

  it("Education resolver: returns 301 on RESOLVED, 503 on API 500/timeout, 404 on authoritative 404 (never 410)", async () => {
    const okRes = await resolveEducationVideoRedirect("en", "intro-video", "https://metarang.com", async () => ({
      status: "found",
      video: { slug: "intro-video", category: { slug: "basics" }, sub_category: { slug: "getting-started" } },
    }));
    expect(okRes.status).toBe(301);
    expect(okRes.headers.get("location")).toBe("https://metarang.com/en/education/category/basics/getting-started/intro-video");

    const errOutcome = await resolveEducationVideoOutcome("fa", "api-500-video", async () => ({
      status: "temporary_error",
      reason: "upstream_http_500",
    }));
    expect(errOutcome.kind).toBe("UPSTREAM_TEMPORARY_ERROR");

    const errRes = await resolveEducationVideoRedirect("fa", "api-timeout-video", "https://metarang.com", async () => {
      throw new Error("AbortError: timeout");
    });
    expect(errRes.status).toBe(503);
    expect(errRes.headers.get("Retry-After")).toBe("60");

    const notFoundRes = await resolveEducationVideoRedirect("fa", "missing-video", "https://metarang.com", async () => ({
      status: "not_found",
      reason: "upstream_404",
    }));
    expect(notFoundRes.status).toBe(404);
  });

  it("robots.ts is compatible with noindex: does NOT Disallow citizen subtabs on production metarang.com", async () => {
    // Verify source does not disallow citizen subtabs on production
    const fs = await import("node:fs");
    const path = await import("node:path");
    const robotsSrc = fs.readFileSync(path.resolve(__dirname, "../../app/robots.ts"), "utf8");
    expect(robotsSrc).not.toContain("/citizens/*/wallet");
    expect(robotsSrc).not.toContain("/citizens/*/summary");
    expect(robotsSrc).toContain('disallow: ["/api/", "/_next/", "/metaverse"]');
    expect(robotsSrc).not.toContain('sitemap: "https://metarang.com/sitemap.xml"');
    expect(SITEMAP_URLS).toHaveLength(63);
    expect(SITEMAP_URLS.every((url) => url.startsWith("https://metarang.com/sitemaps/"))).toBe(true);
    expect(SITEMAP_URLS.some((url) => url.includes("/fa/citizen.xml"))).toBe(true);
    expect(SITEMAP_URLS.some((url) => url.includes("/tr/calendar-versions.xml"))).toBe(true);
    expect(SITEMAP_URLS.some((url) => url.includes("news") || url.includes("articles"))).toBe(false);
    expect(typeof robots).toBe("function");
  });
});
