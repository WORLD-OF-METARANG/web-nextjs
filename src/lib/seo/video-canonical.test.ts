import { describe, expect, it } from "vitest";
import { videoCanonicalUrl } from "./video-canonical";

const route = { category: "wrong", subcategory: "path", videoId: "abc" };

describe("videoCanonicalUrl", () => {
  it("uses the categories from the video data, not the requested path", () => {
    const video = { slug: "abc", category: { slug: "kyc" }, sub_category: { slug: "bank" } };
    expect(videoCanonicalUrl("fa", route, video)).toBe("https://metarang.com/fa/education/category/kyc/bank/abc");
  });

  it("falls back to the requested path without data", () => {
    expect(videoCanonicalUrl("en", route, null)).toBe("https://metarang.com/en/education/category/wrong/path/abc");
  });

  it("does not double encode", () => {
    const encoded = { category: "%D8%A7", subcategory: "b", videoId: "c" };
    expect(videoCanonicalUrl("fa", encoded, null)).toContain("/category/%D8%A7/b/c");
  });
});
