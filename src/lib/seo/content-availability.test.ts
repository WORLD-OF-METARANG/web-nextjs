import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../components/utils/actions", () => ({
  getApiBaseUrl: async () => "https://api.test",
}));

import { isContentMissing, notFoundMetadata, unavailableMetadata } from "./content-availability";

describe("isContentMissing", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    [404, true],
    [200, false],
    [401, false],
    [500, false],
    [503, false],
  ])("HTTP %i -> %s", async (status, expected) => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status })));
    await expect(isContentMissing("citizen", "hm-1")).resolves.toBe(expected);
  });

  it("does not report missing on a network error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("down"))));
    await expect(isContentMissing("citizen", "hm-1")).resolves.toBe(false);
  });

  it("treats a traversal segment as missing without calling the API", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    await expect(isContentMissing("citizen", "..")).resolves.toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("only the not-found metadata is noindex", () => {
    expect(notFoundMetadata("en").robots).toEqual({ index: false, follow: false });
    expect(unavailableMetadata("en")).not.toHaveProperty("robots");
  });
});
