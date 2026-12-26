import { describe, expect, it } from "vitest";
import { isDataUnavailable } from "./data-unavailable";

describe("isDataUnavailable", () => {
  it("treats a successful query with no row as a confirmed result", () => {
    expect(isDataUnavailable(null)).toBe(false);
    expect(isDataUnavailable({ code: "PGRST116" })).toBe(false);
  });

  it("treats any other error as an outage", () => {
    expect(isDataUnavailable({ code: "57014" })).toBe(true);
    expect(isDataUnavailable({})).toBe(true);
  });
});
