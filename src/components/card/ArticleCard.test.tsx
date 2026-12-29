import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import ArticleCard from "./ArticleCard";

vi.mock("next-themes", () => ({ useTheme: () => ({ theme: "light" }) }));

// SVG imports are not transformed to components under Vitest.
vi.mock("@/components/svgs/SvgEducation", () => ({ Like: () => null, Dislike: () => null, View: () => null }));

describe("ArticleCard links", () => {
  it("does not link the sub-category, which has no route", () => {
    const html = renderToStaticMarkup(
      <ArticleCard
        item={{
          id: "1",
          slug: "real-article",
          title: "Title",
          category: "General",
          categorySlug: "general",
          subCategory: "Research Articles",
          author: { name: "A", image: "/a.png", citizenId: "HM-1" },
          stats: { views: 0, likes: 0, dislikes: 0 },
          date: "2026-01-01",
          readingTime: "1",
          image: "/a.png",
          excerpt: "",
        } as any}
        params={{ lang: "en" }}
      />,
    );
    const hrefs = [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);

    expect(html).toContain("Research Articles");
    expect(hrefs).toContain("/en/articles/categories/general/real-article");
    expect(hrefs.some((h) => /Research/i.test(h))).toBe(false);
  });
});
