/**
 * Typed education video resolver separating upstream 5xx/timeouts (503) from true 404 (<= 140 LOC).
 */
import { NextResponse } from "next/server";
import { isValidLocale } from "./destination-validator";
import type { ResolutionOutcome } from "./news-resolver";

export interface EducationVideoLookup {
  slug?: string | null;
  category?: { slug?: string | null } | null;
  sub_category?: { slug?: string | null } | null;
  subCategory?: { slug?: string | null } | null;
}

export type VideoLookupResult =
  | { status: "found"; video: EducationVideoLookup }
  | { status: "not_found"; reason: string }
  | { status: "temporary_error"; reason: string };

function cleanSlug(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n]+/g, "").trim();
}

export async function defaultVideoLookup(slug: string): Promise<VideoLookupResult> {
  const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.metarang.com").replace(/\/$/, "");
  const url = `${apiBase}/api/tutorials/${encodeURIComponent(slug)}`;
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
    });
    if (res.status === 404) {
      return { status: "not_found", reason: "upstream_404" };
    }
    if (!res.ok) {
      return { status: "temporary_error", reason: `upstream_http_${res.status}` };
    }
    const payload = (await res.json()) as { data?: EducationVideoLookup } | EducationVideoLookup;
    const video = (payload && typeof payload === "object" && "data" in payload ? payload.data : payload) as EducationVideoLookup | undefined;
    if (!video || typeof video !== "object") {
      return { status: "temporary_error", reason: "invalid_upstream_json_shape" };
    }
    return { status: "found", video };
  } catch (error) {
    return { status: "temporary_error", reason: error instanceof Error ? error.message : "network_or_parse_error" };
  }
}

export async function resolveEducationVideoOutcome(
  lang: string,
  videoId: string,
  lookup: (slug: string) => Promise<VideoLookupResult> = defaultVideoLookup,
): Promise<ResolutionOutcome> {
  const safeLang = isValidLocale(lang) ? lang : "fa";
  const safeId = cleanSlug(videoId);
  if (!safeId) return { kind: "CONFIRMED_NOT_FOUND", reason: "empty_video_id" };

  let res: VideoLookupResult;
  try {
    res = await lookup(safeId);
  } catch (error) {
    return { kind: "UPSTREAM_TEMPORARY_ERROR", status: 503, reason: error instanceof Error ? error.message : "lookup_threw" };
  }

  if (res.status === "temporary_error") {
    return { kind: "UPSTREAM_TEMPORARY_ERROR", status: 503, reason: res.reason };
  }
  if (res.status === "found") {
    const categorySlug = cleanSlug(res.video?.category?.slug);
    const subSlug = cleanSlug(res.video?.sub_category?.slug ?? res.video?.subCategory?.slug);
    const videoSlug = cleanSlug(res.video?.slug) || safeId;
    if (categorySlug && subSlug && videoSlug) {
      return {
        kind: "RESOLVED",
        destination: `/${safeLang}/education/category/${encodeURIComponent(categorySlug)}/${encodeURIComponent(subSlug)}/${encodeURIComponent(videoSlug)}`,
        contentIdentity: `video:${videoSlug}`,
      };
    }
  }
  return { kind: "CONFIRMED_NOT_FOUND", reason: res.status === "not_found" ? res.reason : "incomplete_video_taxonomy" };
}

export async function resolveEducationVideoRedirect(
  lang: string,
  videoId: string,
  lookup: (slug: string) => Promise<VideoLookupResult> = defaultVideoLookup,
): Promise<NextResponse> {
  const outcome = await resolveEducationVideoOutcome(lang, videoId, lookup);
  if (outcome.kind === "RESOLVED") {
    return new NextResponse(null, { status: 301, headers: { Location: outcome.destination } });
  }
  if (outcome.kind === "UPSTREAM_TEMPORARY_ERROR") {
    return new NextResponse("Service Unavailable", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Retry-After": "60",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }
  return new NextResponse("Not Found", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" },
  });
}
