import { describe, expect, it } from "vitest";
import { resolveEducationVideoRedirect } from "./education-redirect";
import { resolveTranslationWithFallback } from "./locale-fallback";
import { resolveFlatNewsRedirect } from "./news-resolver";
import { getNewsArticlePath } from "../../components/utils/newsUrl";
import nextConfig from "../../../next.config.js";

describe("GSC 404 Route Resolvers & Config Redirects (RC-3, RC-4, RC-5)", () => {
  it("RC-3: redirects legacy education watch/video URLs 301 when found and 410 Gone when absent", async () => {
    const found = await resolveEducationVideoRedirect(
      "fa",
      "intro-video",
      "https://metarang.com",
      async () => ({
        slug: "intro-video\r\n",
        category: { slug: "metaverse\n" },
        sub_category: { slug: "basics " },
      }),
    );
    expect(found.status).toBe(301);
    expect(found.headers.get("location")).toBe(
      "https://metarang.com/fa/education/category/metaverse/basics/intro-video",
    );

    const missing = await resolveEducationVideoRedirect(
      "en",
      "deleted-video",
      "https://metarang.com",
      async () => null,
    );
    expect(missing.status).toBe(410);
    expect(missing.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
  });

  it("RC-3: falls back gracefully for zh/ru/tr/ja/ar to en then fa when locale translation is missing", async () => {
    const fallbackToEn = await resolveTranslationWithFallback("zh", async (code: string) => {
      if (code === "en") return { code: "en", direction: "ltr" };
      throw new Error(`Missing ${code}`);
    });
    expect(fallbackToEn.resolvedLocale).toBe("en");
    expect(fallbackToEn.didFallback).toBe(true);

    const fallbackToFa = await resolveTranslationWithFallback("ja", async (code: string) => {
      if (code === "fa") return { code: "fa", direction: "rtl" };
      throw new Error(`Missing ${code}`);
    });
    expect(fallbackToFa.resolvedLocale).toBe("fa");
    expect(fallbackToFa.didFallback).toBe(true);
  });

  it("RC-4: resolves flat news slugs with 301 redirect and trims CR/LF whitespace, or 410 Gone", async () => {
    const res = await resolveFlatNewsRedirect(
      "fa",
      "news_10018\r\n",
      "https://metarang.com",
      async () => ({ slug: "news_10018\r\n", categorySlug: "technology\n" }),
    );
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe(
      "https://metarang.com/fa/news/categories/technology/news_10018",
    );

    const missing = await resolveFlatNewsRedirect(
      "fa",
      "news_deleted",
      "https://metarang.com",
      async () => null,
    );
    expect(missing.status).toBe(410);
    expect(missing.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");

    expect(getNewsArticlePath("fa", "technology\r\n", "news_10018\n")).toBe(
      "/fa/news/categories/technology/news_10018",
    );
  });

  it("RC-5: next.config.js includes universal 7-locale version and education/categorys permanent redirects", async () => {
    const redirects = await nextConfig.redirects?.();
    expect(redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: "/:lang/version",
          destination: "/:lang/versions",
          permanent: true,
        }),
        expect.objectContaining({
          source: "/:lang/version/:slug*",
          destination: "/:lang/versions/:slug*",
          permanent: true,
        }),
        expect.objectContaining({
          source: "/:lang/education/categorys",
          destination: "/:lang/education/category",
          permanent: true,
        }),
      ]),
    );
  });
});
