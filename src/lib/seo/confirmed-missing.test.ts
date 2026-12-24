import { afterEach, describe, expect, it, vi } from "vitest";
import { noindexIfMissing } from "./confirmed-missing";

const api = (status: number) => {
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.example");
  const fetchMock = vi.fn(async () => new Response(null, { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("noindexIfMissing", () => {
  it("adds noindex when the API confirms a 404", async () => {
    api(404);
    expect(await noindexIfMissing("citizen", "hm-1")).toEqual({ robots: { index: false, follow: false } });
  });

  it.each([200, 429, 500, 503])("leaves the page indexable when the API answers %i", async (status) => {
    api(status);
    expect(await noindexIfMissing("citizen", "hm-1")).toEqual({});
  });

  it("does not call the API for unsafe segments", async () => {
    const fetchMock = api(404);
    expect(await noindexIfMissing("citizen", "..")).toEqual({});
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
