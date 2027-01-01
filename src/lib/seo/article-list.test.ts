import { describe, expect, it } from "vitest";
import { buildArticleListItems } from "./article-list";

describe("articles ItemList", () => {
  it("builds URLs from categorySlug and skips rows that have no page", () => {
    const items = buildArticleListItems(
      [
        { title: "A", slug: "a", categorySlug: "general" },
        { title: "B", slug: "b" },
      ],
      "https://metarang.com/en",
    );

    expect(items).toHaveLength(1);
    expect(items[0].item.url).toBe(
      "https://metarang.com/en/articles/categories/general/a",
    );
  });
});
