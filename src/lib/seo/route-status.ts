import { supabase } from "../../components/utils/lib/supabaseClient";
import fallbackNews from "../../components/utils/news.json";
import { getNewsCategoryPath } from "../../components/utils/newsUrl";
import { getLevelMeta, TAB_TITLE_MAP } from "./level-routes";
import { safeDecode } from "./safe-decode";
import { matchesVersion } from "./version-match";

/**
 * Decides the HTTP status of a content URL before rendering starts (the pages
 * stream, so they can no longer change it). Each lookup mirrors the one its
 * page makes.
 *
 * - "missing": only when the backend positively says the content does not exist.
 * - "unavailable": the backend failed (5xx, unreachable).
 * - "ok": everything else, including timeouts and rate limiting (429). When in
 *   doubt, do not interfere.
 */
export type RouteStatus = "ok" | "missing" | "unavailable";

const TIMEOUT_MS = 3000;

type Lookup = { response?: Response; status: RouteStatus };

async function lookup(url: string): Promise<Lookup> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    const response = await fetch(url, { cache: "no-store", signal });
    if (response.status === 404) return { status: "missing" };
    if (response.status >= 500) return { status: "unavailable" };
    return { status: "ok", response };
  } catch {
    return { status: signal.aborted ? "ok" : "unavailable" };
  }
}

const apiBase = () => process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");

/*
 * The check shares the server's rate limit with the pages (the gateway allows
 * 60 citizen requests a minute per IP), so answers are reused for a short time.
 * Failures are not kept: recovery shows immediately.
 */
const CACHE_MS = 60_000;
const CACHE_LIMIT = 5000;
const cache = new Map<string, { status: RouteStatus; expires: number }>();

export const clearRouteStatusCache = () => cache.clear();

async function remember(key: string, check: () => Promise<RouteStatus>): Promise<RouteStatus> {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.status;

  const status = await check();
  if (status !== "unavailable") {
    if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value as string);
    cache.set(key, { status, expires: Date.now() + CACHE_MS });
  }
  return status;
}

async function apiStatus(...segments: string[]): Promise<RouteStatus> {
  const base = apiBase();
  if (!base) return "ok";
  if (segments.some((segment) => segment === "." || segment === "..")) return "missing";
  const url = `${base}/api/${segments.map(encodeURIComponent).join("/")}`;
  return remember(url, async () => (await lookup(url)).status);
}

type Row = { slug?: string; categorySlug?: string };
const localNews = fallbackNews as Row[];

/** One row by slug. PGRST116 means the query ran and matched nothing. */
async function findBySlug(table: "news" | "articles", slug: string) {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const { data, error } = await supabase
    .from(table)
    .select("slug,categorySlug")
    .eq("slug", slug)
    .abortSignal(signal)
    // Retries would outlast the budget and turn an outage into a "timeout".
    .retry(false)
    .single();
  const failed = Boolean(error && error.code !== "PGRST116");
  return { row: data as Row | null, failed, timedOut: signal.aborted };
}

async function categoryStatus(table: "news" | "articles", categorySlug: string): Promise<RouteStatus> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const { data, error } = await supabase
    .from(table)
    .select("slug")
    .eq("categorySlug", categorySlug)
    .abortSignal(signal)
    // Retries would outlast the budget and turn an outage into a "timeout".
    .retry(false)
    .limit(1);
  if (data?.length) return "ok";
  // The news pages also serve the entries bundled in news.json.
  if (table === "news" && localNews.some((item) => item.categorySlug === categorySlug)) return "ok";
  if (signal.aborted) return "ok";
  return error ? "unavailable" : "missing";
}

async function articleStatus(
  table: "news" | "articles",
  categorySlug: string,
  slug: string,
): Promise<RouteStatus> {
  const found = await findBySlug(table, slug);
  const row =
    found.row ?? (table === "news" ? localNews.find((item) => item.slug === slug) : undefined);
  if (row) return row.categorySlug === categorySlug ? "ok" : "missing";
  if (found.timedOut) return "ok";
  return found.failed ? "unavailable" : "missing";
}

async function versionStatus(slug: string | undefined): Promise<RouteStatus> {
  const base = apiBase();
  if (!base) return "ok";
  const seen = new Set<unknown>();

  for (let page = 1; page <= 20; page++) {
    const result = await lookup(`${base}/api/calendar?type=version&page=${page}`);
    // The calendar endpoint answering 404 is a fault, not a missing version.
    if (!result.response?.ok) return result.status === "ok" ? "ok" : "unavailable";

    const body = await result.response.json().catch(() => null);
    if (!Array.isArray(body?.data)) return "ok";
    const fresh = body.data.filter((item: { id: unknown }) => !seen.has(item.id));
    if (fresh.length === 0) break;
    if (!slug) return "ok";

    for (const item of fresh) {
      if (matchesVersion(item.version_title, slug)) return "ok";
      seen.add(item.id);
    }
  }

  // An empty list proves nothing; the page does not treat it as missing either.
  return seen.size > 0 ? "missing" : "ok";
}

export async function resolveRouteStatus(pathname: string): Promise<RouteStatus> {
  const [lang, section, ...rest] = pathname.split("/").filter(Boolean).map(safeDecode);
  if (!lang || !/^[a-z]{2}$/.test(lang)) return "ok";

  switch (section) {
    case "citizens": {
      const [id, tab, ...extra] = rest;
      const known = !tab || ["summary", "buildings", "wallet", "referral"].includes(tab);
      return id && known && extra.length === 0 ? apiStatus("citizen", id.toLowerCase()) : "ok";
    }
    case "calendar": {
      const [id, ...extra] = rest;
      if (!id || extra.length > 0) return "ok";
      // The API only knows numeric event ids (anything else is HTTP 400).
      return /^\d+$/.test(id) ? apiStatus("calendar", id) : "missing";
    }
    case "education": {
      const [marker, category, subcategory, video, ...extra] = rest;
      if (marker !== "category" || !category || extra.length > 0) return "ok";
      if (video) return apiStatus("tutorials", video);
      return apiStatus("tutorials", "categories", category, ...(subcategory ? [subcategory] : []));
    }
    case "levels": {
      const [marker, levelName, tab, ...extra] = rest;
      if (marker !== "citizen" || !levelName || !tab || extra.length > 0) return "ok";
      const level = getLevelMeta(levelName);
      if (!level || !Object.hasOwn(TAB_TITLE_MAP, tab)) return "missing";
      const levelStatus = await apiStatus("levels", String(level.id));
      return levelStatus === "ok" ? apiStatus("levels", String(level.id), tab) : levelStatus;
    }
    case "news":
    case "articles": {
      const [marker, category, slug, ...extra] = rest;
      if (marker !== "categories" || !category || extra.length > 0) return "ok";
      if (section === "news" && !getNewsCategoryPath(lang, category)) return "missing";
      return slug ? articleStatus(section, category, slug) : categoryStatus(section, category);
    }
    case "versions":
      return rest.length > 1
        ? "ok"
        : remember(`version:${rest[0] ?? ""}`, () => versionStatus(rest[0]?.trim()));
    default:
      return "ok";
  }
}
