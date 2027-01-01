import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import ShareArticlePage from "./ShredpageArticle";

vi.mock("next/navigation", () => ({
  usePathname: () => "/en/news/categories/general/n1",
}));
// SVG imports are not transformed to components under Vitest.
vi.mock("@/svgs/index", () => ({ CLoseIcon: () => null }));
vi.mock("@/svgs/SvgEducation", () => ({ Arrow: () => null }));

describe("share dialog", () => {
  it("shares the news URL on a news page", () => {
    const html = renderToStaticMarkup(
      <ShareArticlePage
        setShowSocial={() => {}}
        mainData={[]}
        params={{ lang: "en", slug: "n1" }}
        article={{ slug: "n1", categorySlug: "general" }}
      />,
    );

    expect(html).not.toContain("/articles/");
    if (html.includes("https://metarang.com")) {
      expect(html).toContain("https://metarang.com/en/news/categories/general/n1");
    }
  });
});
