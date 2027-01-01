import { NextRequest, NextResponse } from "next/server";
import { GONE_PAGE, isRemovedLegacyUrl } from "./lib/seo/legacy-urls";
import { resolveRouteStatus } from "./lib/seo/route-status";
import { evaluateSeoGuard } from "./lib/seo/url-guard";

const RETRY_AFTER_SECONDS = 300;

function withHeaders(response: NextResponse, headers?: Record<string, string>) {
  for (const [key, value] of Object.entries(headers ?? {})) response.headers.set(key, value);
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Removed pages of the previous site.
  if (isRemovedLegacyUrl(pathname)) {
    return new NextResponse(GONE_PAGE, {
      status: 410,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  // Locale validation, verified legacy redirects and corrupted crawler traps.
  const host = request.headers.get("host") || request.nextUrl.host;
  const decision = evaluateSeoGuard(pathname, host);

  if (decision.action === "redirect") {
    let target: URL;
    if (/^https?:\/\//.test(decision.location)) {
      target = new URL(decision.location);
      target.search = request.nextUrl.search;
    } else {
      target = request.nextUrl.clone();
      target.pathname = decision.location;
    }
    return withHeaders(NextResponse.redirect(target, decision.status), decision.headers);
  }

  if (decision.action === "gone" || decision.action === "not_found") {
    return new NextResponse(decision.action === "gone" ? "Gone" : "Not Found", {
      status: decision.status,
      headers: { "Content-Type": "text/plain; charset=utf-8", ...decision.headers },
    });
  }

  const next = (init?: { status: number; headers?: Record<string, string> }) =>
    withHeaders(NextResponse.next(init), decision.headers);

  // Only document requests need an HTTP status. Browsers mark in-app
  // navigation and prefetches with sec-fetch-dest; crawlers send nothing.
  const destination = request.headers.get("sec-fetch-dest");
  const isDocument = !destination || destination === "document";
  if (!isDocument || (request.method !== "GET" && request.method !== "HEAD")) {
    return next();
  }

  let status: Awaited<ReturnType<typeof resolveRouteStatus>> = "ok";
  try {
    status = await resolveRouteStatus(pathname);
  } catch (error) {
    // The status check must never take a page down.
    console.error("[proxy] Route status check failed:", pathname, error);
  }

  // Set the status and let the page render as usual. A rewrite is avoided on
  // purpose: behind a different host Next proxies it back to itself (HTTP 500).
  if (status === "missing") return next({ status: 404 });
  if (status === "unavailable") {
    return next({ status: 503, headers: { "Retry-After": String(RETRY_AFTER_SECONDS) } });
  }
  return next();
}

export const config = {
  // Everything except framework internals, APIs and static files.
  matcher: [
    "/((?!_next/|api/|sitemaps/|uploads/|fonts/|data/|firstpage/|lang/|maplibre/|robots\\.txt|sitemap\\.xml|favicon\\.ico|.*\\.(?:png|jpg|jpeg|JPEG|gif|webp|avif|svg|ico|css|js|mjs|map|woff|woff2|ttf|eot|otf|mp4|webm|xml|json|txt|pdf|zip|webmanifest)$).*)",
  ],
};
