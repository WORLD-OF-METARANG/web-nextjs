import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "../../middleware";
import { evaluateSeoGuard, VALID_LOCALES } from "./url-guard";
import {
  matchesPhysicalWebNextjsRoute,
  validateRedirectCandidate,
} from "./destination-validator";
import { VERIFIED_EXACT_REDIRECT_RULES } from "./redirect-registry";

describe("SEO URL Guard, Verified RedirectRegistry & Middleware Integration (Stage 6)", () => {
  it("1. Returns 410 Gone ONLY for explicitly confirmed permanently corrupted crawler-trap patterns", () => {
    for (const path of [
      "/undefined",
      "/undefined/non-existent-garbage",
      "/&",
      "/$",
      "/&/garbage",
      "/$/garbage",
      "/fa/levels/citizen/%7B%22fbx%22%3Atrue%7D",
      '/fa/levels/citizen/{"fbx":true}',
    ]) {
      const dec = evaluateSeoGuard(path, "metarang.com");
      expect(dec.action).toBe("gone");
      if (dec.action === "gone") {
        expect(dec.status).toBe(410);
        expect(dec.headers["X-Robots-Tag"]).toBe("noindex, nofollow");
      }
    }
  });

  it("2. Eliminates blanket 410: unknown unprefixed paths, /login, /register return clean 404 Not Found", () => {
    for (const path of ["/login", "/register", "/unknown-arbitrary-path", "/random-prefix/citizens/hm-2000001"]) {
      const dec = evaluateSeoGuard(path, "metarang.com");
      expect(dec.action).toBe("not_found");
      if (dec.action === "not_found") {
        expect(dec.status).toBe(404);
        expect(dec.headers["X-Robots-Tag"]).toBe("noindex, nofollow");
      }
    }
  });

  it("3. Explicitly preserves /admin and /news/admin dedicated routes via verified 301", () => {
    const adminDec = evaluateSeoGuard("/admin", "metarang.com");
    expect(adminDec).toEqual({ action: "redirect", location: "/fa/admin", status: 301 });
    const newsAdminDec = evaluateSeoGuard("/news/admin", "metarang.com");
    expect(newsAdminDec).toEqual({ action: "redirect", location: "/fa/news/admin", status: 301 });
  });

  it("4. Collapses exact 1-to-1 legacy/structural renames in ONE SINGLE 301 hop with 0 loops and 0 chains", () => {
    const cases: Array<[string, string]> = [
      ["/citizens/HM-2000001/wallet-history", "/fa/citizens/hm-2000001/wallet"],
      ["/about/version/V1.1.36", "/fa/versions/V1.1.36"],
      ["/version/V1.1.36", "/fa/versions/V1.1.36"],
      ["/news/categories/tech", "/fa/news/categories/tech"],
      ["/fa/citizens/HM-2000001/wallet-history", "/fa/citizens/hm-2000001/wallet"],
      ["/fa/levels/citizen//general-info", "/fa/levels/citizen"],
      ["/about.html", "/fa/about"],
      ["/contact.html", "/fa/contact"],
      ["/rand-id/hm", "/fa/rand-id/hm"],
    ];

    for (const [src, expectedDest] of cases) {
      const first = evaluateSeoGuard(src, "metarang.com");
      expect(first.action).toBe("redirect");
      if (first.action === "redirect") {
        expect(first.status).toBe(301);
        expect(first.location).toBe(expectedDest);
        expect(matchesPhysicalWebNextjsRoute(first.location)).toBe(true);
        // Verify single-hop: evaluating destination MUST NOT redirect again (0 chain, 0 loop)
        const second = evaluateSeoGuard(first.location, "metarang.com");
        expect(second.action).toBe("next");
      }
    }
  });

  it("5. Validates every entry in VERIFIED_EXACT_REDIRECT_RULES against physical routes and zero self-loop", () => {
    for (const rule of VERIFIED_EXACT_REDIRECT_RULES) {
      expect(rule.verified).toBe(true);
      expect(rule.contentIdentity.length).toBeGreaterThan(0);
      const check = validateRedirectCandidate(rule.sourcePattern, rule.destination);
      expect(check.valid).toBe(true);
      const follow = evaluateSeoGuard(rule.destination, "metarang.com");
      expect(follow.action).toBe("next");
    }
  });

  it("6. Tests all 7 valid locales and rejects invalid locales without blanket 410", () => {
    for (const loc of VALID_LOCALES) {
      expect(evaluateSeoGuard(`/${loc}/about`, "metarang.com").action).toBe("next");
      expect(evaluateSeoGuard(`/${loc}/citizens/hm-2000001/wallet`, "metarang.com")).toEqual({
        action: "next",
        headers: { "X-Robots-Tag": "noindex, follow" },
      });
    }
    const invalidLoc = evaluateSeoGuard("/xx/about", "metarang.com");
    expect(invalidLoc.action).toBe("not_found");
  });

  it("8. Does not redirect unverified legacy home-news/home-blogs URLs to unrelated sections", () => {
    for (const path of [
      "/home-news.html",
      "/home-blogs.html",
      "/home-news.html/news",
      "/home-blogs.html/news",
    ]) {
      const decision = evaluateSeoGuard(path, "metarang.com");
      expect(decision.action).toBe("not_found");
      if (decision.action === "not_found") {
        expect(decision.status).toBe(404);
        expect(decision.headers["X-Robots-Tag"]).toBe("noindex, nofollow");
      }
    }
  });

  it("7. Enforces X-Robots-Tag: noindex, nofollow on dev-nextjs.metarang.com and runs real NextRequest middleware", () => {
    const devReq = new NextRequest("https://dev-nextjs.metarang.com/fa/about", {
      headers: { host: "dev-nextjs.metarang.com" },
    });
    const devRes = middleware(devReq);
    expect(devRes.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");

    const notFoundReq = new NextRequest("https://metarang.com/unknown-path-xyz", {
      headers: { host: "metarang.com" },
    });
    const notFoundRes = middleware(notFoundReq);
    expect(notFoundRes.status).toBe(404);
    expect(notFoundRes.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");

    const goneReq = new NextRequest("https://metarang.com/undefined", {
      headers: { host: "metarang.com" },
    });
    const goneRes = middleware(goneReq);
    expect(goneRes.status).toBe(410);
  });
});
