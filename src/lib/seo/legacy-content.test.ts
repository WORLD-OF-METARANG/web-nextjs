import { afterEach, describe, expect, it, vi } from "vitest";
import { isLanguageListUnverified } from "./language-availability";
import { legacyResponse, resolveLegacyNews, resolveLegacyVideo } from "./legacy-content";

const single = vi.fn();
vi.mock("@/components/utils/lib/supabaseClient", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ single }) }) }) },
}));

const api = (status: number, data?: unknown) =>
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ data }), { status })));

afterEach(() => {
  vi.unstubAllGlobals();
  single.mockReset();
});

describe("legacy video URLs", () => {
  it("redirects to the category path taken from the video data", async () => {
    api(200, { slug: "abc", category: { slug: "kyc" }, sub_category: { slug: "bank" } });
    const response = legacyResponse(await resolveLegacyVideo("tr", "abc"));
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("/tr/education/category/kyc/bank/abc");
  });

  it("returns 404 only when the API says the video does not exist", async () => {
    api(404);
    expect(legacyResponse(await resolveLegacyVideo("fa", "abc")).status).toBe(404);
  });

  it.each([429, 500])("returns 503 when the API answers %i", async (status) => {
    api(status);
    expect(legacyResponse(await resolveLegacyVideo("fa", "abc")).status).toBe(503);
  });

  it("rejects an invalid language segment", async () => {
    expect(await resolveLegacyVideo("undefined", "abc")).toEqual({ status: "missing" });
  });
});

describe("legacy flat news URLs", () => {
  it("redirects using the article's own category", async () => {
    single.mockResolvedValue({ data: { slug: "news_1", categorySlug: "rang" }, error: null });
    expect(await resolveLegacyNews("en", "news_1")).toEqual({
      status: "found",
      path: "/en/news/categories/rang/news_1",
    });
  });

  it("is missing when the database confirms there is no row", async () => {
    single.mockResolvedValue({ data: null, error: { code: "PGRST116" } });
    expect(await resolveLegacyNews("en", "news_0")).toEqual({ status: "missing" });
  });

  it("is unavailable, not missing, on a database error", async () => {
    single.mockRejectedValue(new Error("timeout"));
    expect(await resolveLegacyNews("en", "news_0")).toEqual({ status: "unavailable" });
  });

  it("does not redirect from the bundled fallback while the database is failing", async () => {
    single.mockResolvedValue({ data: null, error: { code: "57014" } });
    expect(await resolveLegacyNews("en", "news_10001")).toEqual({ status: "unavailable" });
  });

  it("uses the bundled article once the database confirms it has no row", async () => {
    single.mockResolvedValue({ data: null, error: { code: "PGRST116" } });
    expect(await resolveLegacyNews("en", "news_10001")).toMatchObject({ status: "found" });
  });
});

describe("language availability", () => {
  const offline = [{ code: "fa", offlineFallback: true }];

  it("cannot reject another language while only the offline list is known", () => {
    expect(isLanguageListUnverified("zh", offline)).toBe(true);
  });

  it("still lets junk prefixes and verified unknown languages be 404", () => {
    expect(isLanguageListUnverified("undefined", offline)).toBe(false);
    expect(isLanguageListUnverified("xx", [{ code: "fa" }])).toBe(false);
  });
});
