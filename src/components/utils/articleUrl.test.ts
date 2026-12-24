import { describe, expect, it } from "vitest";
import { getArticleCategoryPath, getArticlePath } from "./articleUrl";

describe("article canonical URL builders", () => {
  it("encodes Unicode and reserved characters within a single category segment", () => {
    expect(getArticleCategoryPath("fa", "علم و فناوری")).toBe(
      "/fa/articles/categories/%D8%B9%D9%84%D9%85%20%D9%88%20%D9%81%D9%86%D8%A7%D9%88%D8%B1%DB%8C",
    );
  });

  it("encodes each article route segment independently", () => {
    expect(getArticlePath("en", "technology", "new article #1")).toBe(
      "/en/articles/categories/technology/new%20article%20%231",
    );
    expect(getArticlePath("en", "technology", "a?b")).toBe(
      "/en/articles/categories/technology/a%3Fb",
    );
  });

  it.each(["", ".", "..", "a/b", "a\\b", "bad\u0000slug"])(
    "rejects unsafe or malformed route segments: %s",
    (segment) => {
      expect(getArticleCategoryPath("fa", segment)).toBeNull();
      expect(getArticlePath("fa", "technology", segment)).toBeNull();
    },
  );

  it("preserves literal percent sequences as data instead of decoding them twice", () => {
    expect(getArticlePath("fa", "technology", "%2F")).toBe(
      "/fa/articles/categories/technology/%252F",
    );
  });

  it("rejects malformed locale prefixes", () => {
    expect(getArticleCategoryPath("fa-IR", "technology")).toBeNull();
    expect(getArticlePath("../", "technology", "article")).toBeNull();
  });
});
