/** Shared backend lookup and short-lived cache of the route status checks. */
export type RouteStatus = "ok" | "missing" | "unavailable";

export const TIMEOUT_MS = 3000;

type Lookup = { response?: Response; status: RouteStatus };

export async function lookup(url: string): Promise<Lookup> {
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

export const apiBase = () => process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");

/*
 * The check shares the server's rate limit with the pages (the gateway allows
 * 60 citizen requests a minute per IP), so answers are reused for a short time.
 * Failures are not kept: recovery shows immediately.
 */
const CACHE_MS = 60_000;
const CACHE_LIMIT = 5000;
const cache = new Map<string, { value: unknown; expires: number }>();

export const clearRouteStatusCache = () => cache.clear();

/** `keep` decides whether an answer may be reused; failures never are. */
export async function remember<T>(
  key: string,
  check: () => Promise<T>,
  keep: (value: T) => boolean = (value) => value !== "unavailable",
): Promise<T> {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value as T;

  const value = await check();
  if (keep(value)) {
    if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value as string);
    cache.set(key, { value, expires: Date.now() + CACHE_MS });
  }
  return value;
}

export async function apiStatus(...segments: string[]): Promise<RouteStatus> {
  const base = apiBase();
  if (!base) return "ok";
  if (segments.some((segment) => segment === "." || segment === "..")) return "missing";
  const url = `${base}/api/${segments.map(encodeURIComponent).join("/")}`;
  return remember(url, async () => (await lookup(url)).status);
}
