import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // News routes are localized under a two-letter language segment.
  // Reject legacy/malformed prefixes (for example /home-blogs.html/news/...) as real HTTP 404s.
  const localizedNewsPath = pathname.match(/^\/([^/]+)\/news(?:\/|$)/);
  if (localizedNewsPath && !/^[a-z]{2}$/.test(localizedNewsPath[1])) {
    return new NextResponse("Not Found", { status: 404 });
  }

  // The page calls notFound() after streaming has started, which yields a 200.
  // Reject unknown level tabs here so they get a real 404 status.
  const levelTab = pathname.match(/^\/[a-z]{2}\/levels\/citizen\/[^/]+\/([^/]+)\/?$/);
  if (levelTab && !/^(general-info|licenses|gem|gift|prize)$/.test(levelTab[1])) {
    return new NextResponse("Not Found", { status: 404 });
  }

  // Profile and its tabs share one lowercase URL, matching their canonical tags.
  const match = pathname.match(
    /^\/([a-z]{2})\/citizens\/(HM-\d+)(\/(?:wallet|summary|buildings|referral))?$/,
  );

  if (match) {
    const lang = match[1];
    const id = match[2].toLowerCase();
    const tab = match[3] ?? "";

    const url = request.nextUrl.clone();
    url.pathname = `/${lang}/citizens/${id}${tab}`;

    return NextResponse.redirect(url, 301);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/:lang/news/:path*", "/:lang/citizens/:id*", "/:lang/levels/citizen/:path*"],
};