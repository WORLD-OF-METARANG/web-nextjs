/**
 * Typed flat-news slug resolver separating upstream 5xx/timeouts (503) from true 404 (<= 140 LOC).
 */
import { NextResponse } from "next/server";
import fallbackNewsData from "../../components/utils/news.json";
import { isValidLocale } from "./destination-validator";

export type ResolutionOutcome =
  | { kind: "RESOLVED"; destination: string; contentIdentity: string }
  | { kind: "CONFIRMED_NOT_FOUND"; reason: string }
  | { kind: "UPSTREAM_TEMPORARY_ERROR"; status: 503; reason: string };

export interface NewsSlugRecord {
  slug?: string | null;
  categorySlug?: string | null;
}

export type NewsLookupResult =
  | { status: "found"; record: NewsSlugRecord }
  | { status: "not_found"; reason: string }
  | { status: "temporary_error"; reason: string };

function cleanSegment(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n]+/g, "").trim();
}

export async function lookupNewsCategoryBySlug(slug: string): Promise<NewsLookupResult> {
  const cleaned = cleanSegment(slug);
  if (!cleaned) return { status: "not_found", reason: "empty_slug" };

  let upstreamFailed = false;
  let upstreamErrorReason = "";

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    try {
      const { supabase } = await import("../../components/utils/lib/supabaseClient");
      const { data, error } = await supabase
        .from("news")
        .select("slug, categorySlug")
        .eq("slug", cleaned)
        .single();

      if (!error && data?.categorySlug) {
        return {
          status: "found",
          record: {
            slug: cleanSegment(data.slug) || cleaned,
            categorySlug: cleanSegment(data.categorySlug),
          },
        };
      }
      if (error) {
        const code = String((error as { code?: string }).code || "");
        // PGRST116 = 0 rows returned (authoritative not found); any other DB error is transient
        if (code !== "PGRST116") {
          upstreamFailed = true;
          upstreamErrorReason = `supabase_error:${code || error.message || "unknown"}`;
        }
      }
    } catch (error) {
      upstreamFailed = true;
      upstreamErrorReason = `supabase_exception:${error instanceof Error ? error.message : String(error)}`;
      console.warn("[news-resolver] Supabase lookup exception:", upstreamErrorReason);
    }
  }

  // 503 BEFORE the static snapshot: a primary-store failure must never be masked by stale news.json
  if (upstreamFailed) {
    return { status: "temporary_error", reason: upstreamErrorReason || "upstream_unreachable" };
  }

  const list = Array.isArray(fallbackNewsData) ? fallbackNewsData : [];
  const item = list.find((entry: { slug?: string; categorySlug?: string }) => cleanSegment(entry?.slug) === cleaned);
  if (item?.categorySlug) {
    return {
      status: "found",
      record: {
        slug: cleanSegment(item.slug) || cleaned,
        categorySlug: cleanSegment(item.categorySlug),
      },
    };
  }
  return { status: "not_found", reason: "slug_not_in_authoritative_store" };
}

export async function resolveFlatNewsOutcome(
  lang: string,
  slug: string,
  lookup: (s: string) => Promise<NewsLookupResult> = lookupNewsCategoryBySlug,
): Promise<ResolutionOutcome> {
  const safeLang = isValidLocale(lang) ? lang : "fa";
  const cleanedSlug = cleanSegment(slug);
  if (!cleanedSlug || cleanedSlug === "categories" || cleanedSlug === "admin") {
    return { kind: "CONFIRMED_NOT_FOUND", reason: "reserved_or_empty_slug" };
  }

  let res: NewsLookupResult;
  try {
    res = await lookup(cleanedSlug);
  } catch (error) {
    return { kind: "UPSTREAM_TEMPORARY_ERROR", status: 503, reason: error instanceof Error ? error.message : "lookup_threw" };
  }

  if (res.status === "temporary_error") {
    return { kind: "UPSTREAM_TEMPORARY_ERROR", status: 503, reason: res.reason };
  }
  if (res.status === "found") {
    const categorySlug = cleanSegment(res.record.categorySlug);
    const canonicalSlug = cleanSegment(res.record.slug) || cleanedSlug;
    if (categorySlug && canonicalSlug) {
      return {
        kind: "RESOLVED",
        destination: `/${safeLang}/news/categories/${encodeURIComponent(categorySlug)}/${encodeURIComponent(canonicalSlug)}`,
        contentIdentity: `news:${canonicalSlug}`,
      };
    }
  }
  return { kind: "CONFIRMED_NOT_FOUND", reason: res.status === "not_found" ? res.reason : "missing_category_slug" };
}

export async function resolveFlatNewsRedirect(
  lang: string,
  slug: string,
  lookup: (s: string) => Promise<NewsLookupResult> = lookupNewsCategoryBySlug,
): Promise<NextResponse> {
  const outcome = await resolveFlatNewsOutcome(lang, slug, lookup);
  if (outcome.kind === "RESOLVED") return new NextResponse(null, { status: 301, headers: { Location: outcome.destination } });
  if (outcome.kind === "UPSTREAM_TEMPORARY_ERROR") {
    return new NextResponse("Service Unavailable", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Retry-After": "60", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" },
    });
  }
  return new NextResponse("Not Found", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" },
  });
}
