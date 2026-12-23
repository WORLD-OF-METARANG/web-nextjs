import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "../../middleware";
import { evaluateSeoGuard } from "./url-guard";

vi.mock("next/headers", () => ({
  headers: vi.fn(),
}));

import { headers } from "next/headers";
import robots from "../../app/robots";

describe("GSC 404 SEO URL Guard (RC-1, RC-2, RC-5, RC-6)", () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_INDEX_CITIZEN_SUBTABS;
    vi.clearAllMocks();
  });

  it("RC-1: lowercases uppercase citizen IDs across all citizen paths and sets noindex on sub-tabs", () => {
    const upperWallet = middleware(new NextRequest("https://metarang.com/fa/citizens/HM-2000001/wallet"));
    expect(upperWallet.status).toBe(301);
    expect(upperWallet.headers.get("location")).toBe("https://metarang.com/fa/citizens/hm-2000001/wallet");

    const lowerWallet = middleware(new NextRequest("https://metarang.com/fa/citizens/hm-2000001/wallet"));
    expect(lowerWallet.headers.get("x-middleware-next")).toBe("1");
    expect(lowerWallet.headers.get("X-Robots-Tag")).toBe("noindex, follow");

    const lowerSummary = middleware(new NextRequest("https://metarang.com/en/citizens/hm-2000001/summary"));
    expect(lowerSummary.headers.get("X-Robots-Tag")).toBe("noindex, follow");

    process.env.NEXT_PUBLIC_INDEX_CITIZEN_SUBTABS = "true";
    const indexedWallet = middleware(new NextRequest("https://metarang.com/fa/citizens/hm-2000001/wallet"));
    expect(indexedWallet.headers.get("X-Robots-Tag")).toBeNull();
  });

  it("RC-2: rescues valid public suffixes with 301 and returns 410 Gone for corrupted prefixes", () => {
    const rescuedNews = middleware(
      new NextRequest("https://metarang.com/undefined/news/categories/tech/news_10018"),
    );
    expect(rescuedNews.status).toBe(301);
    expect(rescuedNews.headers.get("location")).toBe(
      "https://metarang.com/fa/news/categories/tech/news_10018",
    );

    const legacyAbout = middleware(new NextRequest("https://metarang.com/about.html"));
    expect(legacyAbout.status).toBe(301);
    expect(legacyAbout.headers.get("location")).toBe("https://metarang.com/fa/about");

    const legacyBlogs = middleware(new NextRequest("https://metarang.com/home-blogs.html"));
    expect(legacyBlogs.status).toBe(301);
    expect(legacyBlogs.headers.get("location")).toBe("https://metarang.com/fa/articles");

    for (const badPath of ["/undefined", "/undefined/not-a-section", "/&", "/$", "/forgot-password/x", "/app"]) {
      const res = middleware(new NextRequest(`https://metarang.com${badPath}`));
      expect(res.status).toBe(410);
      expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    }
  });

  it("RC-5: blocks FBX JSON level payloads with 410 Gone and redirects empty //gem segment", () => {
    const fbxEncoded = middleware(
      new NextRequest("https://metarang.com/fa/levels/citizen/%7B%22fbx%22:%22a.fbx%22%7D/gem"),
    );
    expect(fbxEncoded.status).toBe(410);
    expect(fbxEncoded.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");

    const emptyLevel = evaluateSeoGuard("/fa/levels/citizen//gem", "metarang.com");
    expect(emptyLevel).toEqual({
      action: "redirect",
      location: "/fa/levels/citizen",
      status: 301,
    });
  });

  it("RC-6: canonicalizes www host to apex and sets noindex on non-prod hosts + robots.ts", async () => {
    const wwwReq = new NextRequest("https://www.metarang.com/fa/news?page=2", {
      headers: { host: "www.metarang.com" },
    });
    const wwwRes = middleware(wwwReq);
    expect(wwwRes.status).toBe(301);
    expect(wwwRes.headers.get("location")).toBe("https://metarang.com/fa/news?page=2");

    const stageReq = new NextRequest("https://stage-web.metarang.com/fa/news", {
      headers: { host: "stage-web.metarang.com" },
    });
    const stageRes = middleware(stageReq);
    expect(stageRes.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");

    vi.mocked(headers).mockResolvedValueOnce(new Headers({ host: "dev-web.metarang.com" }) as any);
    const devRobots = await robots();
    expect(devRobots.rules).toEqual([{ userAgent: "*", disallow: "/" }]);

    vi.mocked(headers).mockResolvedValueOnce(new Headers({ host: "metarang.com" }) as any);
    const prodRobots = await robots();
    expect(prodRobots.sitemap).toBe("https://metarang.com/sitemap.xml");
    const rule = Array.isArray(prodRobots.rules) ? prodRobots.rules[0] : prodRobots.rules;
    expect(rule.disallow).toContain("/*/citizens/*/wallet");
  });
});
