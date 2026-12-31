import { NextRequest, NextResponse } from "next/server";
import { GONE_PAGE, isRemovedLegacyUrl } from "./lib/seo/legacy-urls";
import { resolveRouteStatus } from "./lib/seo/route-status";

const RETRY_AFTER_SECONDS = 300;

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Removed pages of the previous site.
  if (isRemovedLegacyUrl(pathname)) {
    return new NextResponse(GONE_PAGE, {
      status: 410,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  // News routes are localized under a two-letter language segment.
  // Reject legacy/malformed prefixes (for example /home-blogs.html/news/...) as real HTTP 404s.
  const localizedNewsPath = pathname.match(/^\/([^/]+)\/news(?:\/|$)/);
  if (localizedNewsPath && !/^[a-z]{2}$/.test(localizedNewsPath[1])) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const match = pathname.match(/^\/([a-z]{2})\/citizens\/(HM-\d+)$/);

  if (match) {
    const lang = match[1];
    const id = match[2].toLowerCase();

    const url = request.nextUrl.clone();
    url.pathname = `/${lang}/citizens/${id}`;

    return NextResponse.redirect(url, 301);
  }

  // Only document requests need an HTTP status. Browsers mark in-app
  // navigation and prefetches with sec-fetch-dest; crawlers send nothing.
  const destination = request.headers.get("sec-fetch-dest");
  const isDocument = !destination || destination === "document";
  if (!isDocument || (request.method !== "GET" && request.method !== "HEAD")) {
    return NextResponse.next();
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
  if (status === "missing") return NextResponse.next({ status: 404 });
  if (status === "unavailable") {
    return NextResponse.next({
      status: 503,
      headers: { "Retry-After": String(RETRY_AFTER_SECONDS) },
    });
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/:removed(about\\.html|contact\\.html|home-blogs\\.html|home-news\\.html)/:path*",
    "/:lang/news/:path*",
    "/:lang/citizens/:id*",
    "/:lang/articles/categories/:path*",
    "/:lang/education/category/:path*",
    "/:lang/levels/citizen/:path*",
    "/:lang/versions/:path*",
    "/:lang/calendar/:id+",
  ],
};
