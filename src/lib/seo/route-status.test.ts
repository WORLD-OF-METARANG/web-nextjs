import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Result = { data: unknown; error: { code?: string } | null };
const db = vi.hoisted(() => ({
  result: { data: null, error: null } as Result,
  filters: [] as [string, string][],
}));

vi.mock("../../components/utils/lib/supabaseClient", () => {
  const query = {
    select: () => query,
    eq: (column: string, value: string) => (db.filters.push([column, value]), query),
    abortSignal: () => query,
    retry: () => query,
    single: async () => db.result,
    limit: async () => db.result,
  };
  return { supabase: { from: () => query } };
});

import { clearRouteStatusCache, resolveRouteStatus } from "./route-status";

const stubFetch = (handler: (url: string) => Response | Promise<Response>) => {
  const spy = vi.fn(async (url: string) => handler(url));
  vi.stubGlobal("fetch", spy);
  return spy;
};
const reply = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  clearRouteStatusCache();
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.test");
  db.result = { data: null, error: null };
  db.filters = [];
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const API_PAGES = [
  "/fa/citizens/hm-1",
  "/fa/citizens/hm-1/wallet",
  "/fa/education/category/c",
  "/fa/education/category/c/s",
  "/fa/education/category/c/s/v",
  "/fa/levels/citizen/citizen-baguette/gem",
  "/fa/versions/V1.0.1",
  "/fa/versions",
  "/fa/calendar/753",
];

describe("API backed pages", () => {
  it.each(API_PAGES)("%s: a failing API is unavailable, never missing", async (path) => {
    for (const status of [500, 502, 503]) {
      stubFetch(() => reply(status));
      await expect(resolveRouteStatus(path)).resolves.toBe("unavailable");
    }
    stubFetch(() => Promise.reject(new Error("ECONNREFUSED")));
    await expect(resolveRouteStatus(path)).resolves.toBe("unavailable");
  });

  it.each(API_PAGES.slice(0, 6))("%s: an API 404 is missing", async (path) => {
    stubFetch(() => reply(404));
    await expect(resolveRouteStatus(path)).resolves.toBe("missing");
  });

  it.each(API_PAGES.slice(0, 6))("%s: 200, 401 and 403 are left alone", async (path) => {
    for (const status of [200, 401, 403]) {
      stubFetch(() => reply(status));
      await expect(resolveRouteStatus(path)).resolves.toBe("ok");
    }
  });

  it.each(API_PAGES)("%s: rate limiting never turns a page into 503 or 404", async (path) => {
    stubFetch(() => reply(429));
    await expect(resolveRouteStatus(path)).resolves.toBe("ok");
  });

  it("asks the API once for repeated requests to the same content", async () => {
    const spy = stubFetch(() => reply(200));
    await resolveRouteStatus("/fa/citizens/hm-1");
    await resolveRouteStatus("/en/citizens/hm-1/wallet");
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("does not remember a failure", async () => {
    stubFetch(() => reply(503));
    await expect(resolveRouteStatus("/fa/citizens/hm-1")).resolves.toBe("unavailable");
    stubFetch(() => reply(200));
    await expect(resolveRouteStatus("/fa/citizens/hm-1")).resolves.toBe("ok");
  });

  it("does not interfere on a timeout", async () => {
    const controller = new AbortController();
    vi.spyOn(AbortSignal, "timeout").mockReturnValue(controller.signal);
    stubFetch(() => {
      controller.abort();
      return Promise.reject(new Error("timeout"));
    });
    await expect(resolveRouteStatus("/fa/citizens/hm-1")).resolves.toBe("ok");
    vi.restoreAllMocks();
  });

  it("asks for the same resources the pages use", async () => {
    const spy = stubFetch(() => reply(200));
    await resolveRouteStatus("/fa/citizens/HM-1/summary");
    await resolveRouteStatus("/fa/education/category/c/s/v");
    expect(spy.mock.calls.map(([url]) => url)).toEqual([
      "https://api.test/api/citizen/hm-1",
      "https://api.test/api/tutorials/v",
    ]);
  });

  it("checks calendar events by numeric id only", async () => {
    const spy = stubFetch(() => reply(404));
    await expect(resolveRouteStatus("/fa/calendar/753")).resolves.toBe("missing");
    await expect(resolveRouteStatus("/fa/calendar/abc")).resolves.toBe("missing");
    expect(spy.mock.calls.map(([url]) => url)).toEqual(["https://api.test/api/calendar/753"]);
  });

  it("rejects unknown level names and tabs without calling the API", async () => {
    const spy = stubFetch(() => reply(200));
    await expect(resolveRouteStatus("/fa/levels/citizen/nope/gem")).resolves.toBe("missing");
    await expect(resolveRouteStatus("/fa/levels/citizen/citizen-baguette/nope")).resolves.toBe("missing");
    expect(spy).not.toHaveBeenCalled();
  });
});

describe("versions", () => {
  const pages = (url: string) =>
    reply(200, { data: url.endsWith("page=1") ? [{ id: 1, version_title: "V1.0.1" }] : [] });

  it.each([
    ["/fa/versions/V1.0.1", "ok"],
    ["/fa/versions/v1.0.1", "ok"],
    ["/fa/versions", "ok"],
    ["/fa/versions/V9.9.9", "missing"],
  ])("%s -> %s", async (path, expected) => {
    stubFetch(pages);
    await expect(resolveRouteStatus(path)).resolves.toBe(expected);
  });

  it("does not call an empty list proof of a missing version", async () => {
    stubFetch(() => reply(200, { data: [] }));
    await expect(resolveRouteStatus("/fa/versions/V9.9.9")).resolves.toBe("ok");
  });
});

describe.each(["news", "articles"])("%s detail", (section) => {
  const path = `/fa/${section}/categories/cat/slug`;

  it("is ok for the right category and missing for a wrong one", async () => {
    db.result = { data: { slug: "slug", categorySlug: "cat" }, error: null };
    await expect(resolveRouteStatus(path)).resolves.toBe("ok");
    db.result = { data: { slug: "slug", categorySlug: "other" }, error: null };
    await expect(resolveRouteStatus(path)).resolves.toBe("missing");
  });

  it("is missing only when the query matched no row", async () => {
    db.result = { data: null, error: { code: "PGRST116" } };
    await expect(resolveRouteStatus(path)).resolves.toBe("missing");
    db.result = { data: null, error: { code: "57014" } };
    await expect(resolveRouteStatus(path)).resolves.toBe("unavailable");
  });

  it("queries the decoded slug", async () => {
    await resolveRouteStatus(`/fa/${section}/categories/cat/${encodeURIComponent("ابزار رنگ آبی")}`);
    expect(db.filters).toContainEqual(["slug", "ابزار رنگ آبی"]);
  });

  it("tells an empty category from a failed query", async () => {
    const category = `/fa/${section}/categories/cat`;
    db.result = { data: [], error: null };
    await expect(resolveRouteStatus(category)).resolves.toBe("missing");
    db.result = { data: null, error: { code: "57014" } };
    await expect(resolveRouteStatus(category)).resolves.toBe("unavailable");
    db.result = { data: [{ slug: "x" }], error: null };
    await expect(resolveRouteStatus(category)).resolves.toBe("ok");
  });
});

describe("paths it does not own", () => {
  it.each(["/fa", "/fa/about", "/fa/citizens", "/fa/education", "/about.html", "/fa/news/categories"])(
    "%s",
    async (path) => {
      const spy = stubFetch(() => reply(404));
      await expect(resolveRouteStatus(path)).resolves.toBe("ok");
      expect(spy).not.toHaveBeenCalled();
    },
  );
});
