import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { isNonProdHost } from "../lib/seo/url-guard";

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
    sitemap: "https://metarang.com/sitemap.xml",
  };
}
