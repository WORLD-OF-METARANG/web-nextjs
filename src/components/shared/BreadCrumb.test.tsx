import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import BreadCrumb from "./BreadCrumb";

// SVG imports are not transformed to components under Vitest.
vi.mock("@/svgs/index", () => ({ ArrowMenu: () => null }));
let pathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));
vi.mock("axios", () => ({ default: { get: vi.fn() } }));

const hrefs = (path: string, params: Record<string, string>) => {
  pathname = path;
  const html = renderToStaticMarkup(
    <BreadCrumb params={{ lang: "en", ...params }} title="T" articleCat="General" />,
  );
  return [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
};

describe("breadcrumb links stay inside their own section", () => {
  it("news article", () => {
    expect(
      hrefs("/en/news/categories/general/n1", { category: "general", slug: "n1" }),
    ).toEqual([
      "/en",
      "/en/news",
      "/en/news/categories",
      "/en/news/categories/general",
      "/en/news/categories/general/n1",
    ]);
  });

  it("article", () => {
    expect(
      hrefs("/en/articles/categories/general/a1", { category: "general", slug: "a1" }),
    ).toEqual([
      "/en",
      "/en/articles",
      "/en/articles/categories",
      "/en/articles/categories/general",
      "/en/articles/categories/general/a1",
    ]);
  });

  it("education sub-category", () => {
    expect(
      hrefs("/en/education/category/general/basics", {
        category: "general",
        subcategory: "basics",
      }),
    ).toEqual([
      "/en",
      "/en/education",
      "/en/education/category",
      "/en/education/category/general",
      "/en/education/category/general/basics",
    ]);
  });
});
