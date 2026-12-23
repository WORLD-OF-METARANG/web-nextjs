import { NextRequest, NextResponse } from "next/server";
import { evaluateSeoGuard } from "./lib/seo/url-guard";

export function middleware(request: NextRequest) {
  const host = request.headers.get("host") || request.nextUrl.host || "";
  const decision = evaluateSeoGuard(request.nextUrl.pathname, host);

  if (decision.action === "redirect") {
    let target: URL;
    if (decision.location.startsWith("http://") || decision.location.startsWith("https://")) {
      target = new URL(decision.location);
      target.search = request.nextUrl.search;
    } else {
      target = request.nextUrl.clone();
      target.pathname = decision.location;
    }
    const response = NextResponse.redirect(target, decision.status);
    if (decision.headers) {
      for (const [key, value] of Object.entries(decision.headers)) {
        response.headers.set(key, value);
      }
    }
    return response;
  }

  if (decision.action === "gone") {
    return new NextResponse("Gone", {
      status: 410,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        ...decision.headers,
      },
    });
  }

  if (decision.action === "not_found") {
    return new NextResponse("Not Found", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        ...decision.headers,
      },
    });
  }

  const response = NextResponse.next();
  if (decision.headers) {
    for (const [key, value] of Object.entries(decision.headers)) {
      response.headers.set(key, value);
    }
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/|api/|sitemaps/|uploads/|fonts/|data/|firstpage/|lang/|robots\\.txt|sitemap\\.xml|favicon\\.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|map|woff|woff2|ttf|eot|otf|mp4|webm|xml|json|txt|pdf)$).*)",
  ],
};