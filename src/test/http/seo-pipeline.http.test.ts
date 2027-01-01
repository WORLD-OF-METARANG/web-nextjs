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
    const hops = await follow(base, "/forgot-password/about", PROD);
    expect(hops).toHaveLength(1);
    expect(hops[0].status).toBe(404);
    expect(hops[0].xRobots).toBe("noindex, nofollow");
  });

  it("confirmed corrupted traps return 410 Gone", async () => {
    for (const p of ["/undefined", "/&", "/$", "/undefined/citizens/HM-2000007"]) {
      expect((await follow(base, p, PROD))[0].status, p).toBe(410);
    }
  });

  it("old .html pages redirect once; anything below them is 410", async () => {
    for (const [from, to] of [
      ["/about.html", "/fa/about"],
      ["/contact.html", "/fa/contact"],
      ["/home-news.html", "/fa/news"],
      ["/home-blogs.html", "/fa/articles"],
    ]) {
      const hops = await follow(base, from, PROD);
      expect(hops.map((hop) => hop.status), from).toEqual([301, 200]);
      expect(new URL(hops[0].location!, base).pathname, from).toBe(to);
    }
    for (const p of ["/about.html/something", "/home-blogs.html/articles/x/y/news_10006"]) {
      const hops = await follow(base, p, PROD);
      expect(hops.map((hop) => hop.status), p).toEqual([410]);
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
