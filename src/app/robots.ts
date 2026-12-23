import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { isNonProdHost, shouldIndexCitizenSubtabs } from "../lib/seo/url-guard";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const headerStore = await headers();
  const host = headerStore.get("host") || "";

  if (isNonProdHost(host)) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    };
  }

  const disallow = ["/api/", "/_next/"];
  if (!shouldIndexCitizenSubtabs()) {
    disallow.push(
      "/*/citizens/*/wallet",
      "/*/citizens/*/summary",
      "/*/citizens/*/buildings",
    );
  }

  return {
    rules: [{ userAgent: "*", allow: "/", disallow }],
    sitemap: "https://metarang.com/sitemap.xml",
  };
}
