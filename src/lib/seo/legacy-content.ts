/**
 * Resolves retired content URLs to their current path using the content's own data.
 * "missing" is returned only when the data source confirms it; any other failure is
 * "unavailable" so that an outage never turns into a permanent 404.
 */
import { NextResponse } from "next/server";
import { getNewsArticlePath } from "@/components/utils/newsUrl";
import fallbackNews from "@/components/utils/news.json";

export type Resolution =
  | { status: "found"; path: string }
  | { status: "missing" }
  | { status: "unavailable" };

const LANG = /^[a-z]{2}$/;
const segment = (value: unknown) =>
  typeof value === "string" && value.trim() && !/[\/\\?#]/.test(value)
    ? encodeURIComponent(value.trim())
    : null;

export async function resolveLegacyVideo(lang: string, videoSlug: string): Promise<Resolution> {
  const requested = segment(videoSlug);
  if (!LANG.test(lang) || !requested) return { status: "missing" };

  try {
    const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.metarang.com").replace(/\/$/, "");
    const response = await fetch(`${apiBase}/api/tutorials/${requested}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 404) return { status: "missing" };
    if (!response.ok) return { status: "unavailable" };

    const video = (await response.json())?.data;
    const category = segment(video?.category?.slug);
    const subcategory = segment(video?.sub_category?.slug);
    if (!category || !subcategory) return { status: "unavailable" };

    const slug = segment(video.slug) ?? requested;
    return { status: "found", path: `/${lang}/education/category/${category}/${subcategory}/${slug}` };
  } catch (error) {
    console.warn("[legacy-content] video lookup failed:", error);
    return { status: "unavailable" };
  }
}

export async function resolveLegacyNews(lang: string, newsSlug: string): Promise<Resolution> {
  if (!LANG.test(lang) || !segment(newsSlug)) return { status: "missing" };

  try {
    // Same source and fallback order as the news article page.
    const { supabase } = await import("@/components/utils/lib/supabaseClient");
    const { data, error } = await supabase
      .from("news")
      .select("slug, categorySlug")
      .eq("slug", newsSlug)
      .single();
    // Redirect only to the very article that was asked for.
    const path = data?.slug === newsSlug ? getNewsArticlePath(lang, data.categorySlug, data.slug) : null;
    if (path) return { status: "found", path };
    // PGRST116: the query succeeded and matched no row. Any other outcome is not
    // proof of anything, so no permanent redirect is issued from the fallback.
    if (error?.code !== "PGRST116") return { status: "unavailable" };
  } catch (error) {
    console.warn("[legacy-content] news lookup failed:", error);
    return { status: "unavailable" };
  }

  // Confirmed absent from the database: the article page still renders bundled items.
  const item = fallbackNews.find((entry) => entry.slug === newsSlug);
  const path = item && getNewsArticlePath(lang, item.categorySlug, item.slug);
  return path ? { status: "found", path } : { status: "missing" };
}

export function legacyResponse(resolution: Resolution): NextResponse {
  if (resolution.status === "found") {
    // Relative Location: stays correct behind a reverse proxy.
    return new NextResponse(null, { status: 301, headers: { Location: resolution.path } });
  }
  const unavailable = resolution.status === "unavailable";
  return new NextResponse(unavailable ? "Service Unavailable" : "Not Found", {
    status: unavailable ? 503 : 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex",
      ...(unavailable ? { "Retry-After": "3600", "Cache-Control": "no-store" } : {}),
    },
  });
}
