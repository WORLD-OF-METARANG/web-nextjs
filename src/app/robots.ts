import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { isNonProdHost } from "../lib/seo/url-guard";

const ACTIVE_LOCALES = ["fa", "en", "ar", "ru", "zh", "ja", "tr"] as const;
const GENERATED_SITEMAP_FILES = [
  "citizen.xml",
  "user-wallet.xml",
  "user-lands.xml",
  "user-buildings.xml",
  "education-single-video.xml",
  "education-category.xml",
  "education-sub-category.xml",
  "calendar-events.xml",
  "calendar-versions.xml",
] as const;

// The sitemap-generator-service writes these files beneath
// /opt/metarang/sitemaps/<locale>/, mounted by web-nextjs at /public/sitemaps/.
export const SITEMAP_URLS = ACTIVE_LOCALES.flatMap((locale) =>
  GENERATED_SITEMAP_FILES.map((filename) => `https://metarang.com/sitemaps/${locale}/${filename}`)
);

export default async function robots(): Promise<MetadataRoute.Robots> {
  const headerStore = await headers();
  const host = headerStore.get("host") || "";

  if (isNonProdHost(host)) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    };
  }

  // Unified robots source (replaces public/robots.txt): production keeps the legacy `Disallow: /metaverse`.
  // Allow Googlebot to crawl citizen subtabs so it can observe 301 redirects and X-Robots-Tag: noindex, follow
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/_next/", "/metaverse"] }],
    sitemap: SITEMAP_URLS,
  };
}
