// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { follow, request, startServer } from "./server";

const PROD = "metarang.com";
const STAGE = "dev-nextjs.metarang.com";
let base = "";
let stop: () => void = () => undefined;

beforeAll(async () => {
  ({ base, stop } = await startServer());
});
afterAll(() => stop());

describe("Full Next.js pipeline over HTTP (redirect: manual, hop-by-hop)", () => {
  it("spider-trap concatenations return clean 404 + noindex (no unverified 301)", async () => {
    for (const p of ["/forgot-password/about", "/about.html/news", "/about.html/levels/citizen/undefined/gem", "/home-blogs.html/articles/x/y/news_10006", "/home-news.html", "/home-blogs.html", "/home-news.html/news", "/home-blogs.html/news"]) {
      const hops = await follow(base, p, PROD);
      expect(hops, p).toHaveLength(1);
      expect(hops[0].status, p).toBe(404);
      expect(hops[0].xRobots, p).toBe("noindex, nofollow");
    }
  });

  it("confirmed corrupted traps return 410 Gone", async () => {
    for (const p of ["/undefined", "/&", "/$", "/undefined/citizens/HM-2000007"]) {
      expect((await follow(base, p, PROD))[0].status, p).toBe(410);
    }
  });

  it("exact 1-to-1 legacy pages are a single 301 hop to a non-redirecting page", async () => {
    for (const [src, dest] of [["/about.html", "/fa/about"], ["/contact.html", "/fa/contact"]]) {
      const hops = await follow(base, src, PROD);
      expect(hops[0].status, src).toBe(301);
      expect(hops[0].location, src).toBe(dest);
      expect(hops, src).toHaveLength(2);
      // Destination must not redirect again nor 404 (a 5xx is tolerated here: pages need live backends, unavailable locally).
      expect([301, 302, 307, 308, 404], src).not.toContain(hops[1].status);
    }
  });

  it("/admin and /news/admin end on a final hop carrying X-Robots-Tag: noindex, nofollow", async () => {
    for (const p of ["/admin", "/news/admin"]) {
      const hops = await follow(base, p, PROD);
      expect(hops[0].status, p).toBe(301);
      expect(hops[hops.length - 1].xRobots, p).toBe("noindex, nofollow");
    }
  });

  it("robots.txt is served by the unified robots.ts (prod keeps /metaverse, stage blocks all)", async () => {
    const prod = await request(base, "/robots.txt", PROD);
    expect(prod.status).toBe(200);
    expect(prod.body).toContain("Disallow: /metaverse");
    expect((await request(base, "/robots.txt", STAGE)).body).toContain("Disallow: /");
  });

  it("unsupported locale on version redirects is rejected (404), never 308 -> 404", async () => {
    const hops = await follow(base, "/xx/version/foo", PROD);
    expect(hops).toHaveLength(1);
    expect(hops[0].status).toBe(404);
  });
});
