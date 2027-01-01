import { describe, expect, it } from "vitest";
import { isLanguageListUnverified } from "./language-availability";

describe("language availability", () => {
  const offline = [{ code: "fa", offlineFallback: true }];

  it("cannot reject another language while only the offline list is known", () => {
    expect(isLanguageListUnverified("zh", offline)).toBe(true);
  });

  it("still lets junk prefixes and verified unknown languages be 404", () => {
    expect(isLanguageListUnverified("undefined", offline)).toBe(false);
    expect(isLanguageListUnverified("xx", [{ code: "fa" }])).toBe(false);
  });
});
