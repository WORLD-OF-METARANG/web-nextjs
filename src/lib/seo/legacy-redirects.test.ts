import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config.js";

describe("legacy static-site redirects", () => {
  it("maps only the exact retired pages, permanently", async () => {
    const redirects = await nextConfig.redirects!();
    const html = redirects.filter((rule) => rule.source.includes(".html"));

    expect(html.map((rule) => [rule.source, rule.destination])).toEqual([
      ["/about.html", "/fa/about"],
      ["/contact.html", "/fa/contact"],
      ["/home-news.html", "/fa/news"],
      ["/home-blogs.html", "/fa/articles"],
    ]);
    expect(html.every((rule) => rule.permanent && !rule.source.includes(":"))).toBe(true);
  });
});
