import { describe, expect, it, vi } from "vitest";
import { evaluateSeoGuard } from "./url-guard";
import { hasCorruptedSegment, validateRedirectCandidate } from "./destination-validator";
import { matchVerifiedRedirect } from "./redirect-registry";
import fallbackNewsData from "../../components/utils/news.json";

const supabaseResult = vi.hoisted(() => ({ value: { data: null as unknown, error: null as unknown } }));
vi.mock("../../components/utils/lib/supabaseClient", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ single: async () => supabaseResult.value }) }) }) },
}));

describe("Stage-QA 5226: no unverified prefix stripping, admin final-hop noindex, 503-before-static-fallback", () => {
  it("8. Multi-segment spider-trap concatenations are NOT stripped: clean 404 (corrupted-prefix traps 410)", () => {
    for (const path of [
      "/forgot-password/about",
      "/about.html/levels/citizen/undefined/gem",
      "/home-blogs.html/articles/foo/bar/news_10006",
      "/home-blogs.html/citizens/HM-2000001/wallet-history",
      "/version/a/b/c",
      "/levels/citizen/undefined/gem",
    ]) {
      const dec = evaluateSeoGuard(path, "metarang.com");
      expect(dec.action, path).toBe("not_found");
      if (dec.action === "not_found") expect(dec.headers["X-Robots-Tag"]).toBe("noindex, nofollow");
    }
    // News and article addresses behind these prefixes go to the category index.
    for (const path of ["/undefined/news", "/home-news.html/news/categories/tech"]) {
      expect(evaluateSeoGuard(path, "metarang.com").action, path).toBe("redirect");
    }
    for (const path of ["/undefined/citizens/HM-2000007", "/undefined/education"]) {
      expect(evaluateSeoGuard(path, "metarang.com").action, path).toBe("gone");
    }
    expect(matchVerifiedRedirect("/forgot-password/about")).toBeNull();
    expect(validateRedirectCandidate("/x", "/fa/levels/citizen/undefined/gem")).toEqual({ valid: false, reason: "corrupted_path_segment" });
    expect(hasCorruptedSegment("/fa/news/%E0%A4%A")).toBe(false); // malformed percent-encoding never throws
  });

  it("9. Admin panels carry final-hop X-Robots-Tag: noindex, nofollow on production and stage", () => {
    for (const host of ["metarang.com", "dev-nextjs.metarang.com"]) {
      for (const path of ["/fa/admin", "/fa/news/admin", "/en/admin/webhook-inspector"]) {
        expect(evaluateSeoGuard(path, host), `${host}${path}`).toEqual({ action: "next", headers: { "X-Robots-Tag": "noindex, nofollow" } });
      }
    }
  });

  it("10. A slug present in news.json returns 503 (not a stale 301) while the primary store is failing", async () => {
    const { resolveFlatNewsOutcome } = await import("./news-resolver");
    const entry = (fallbackNewsData as Array<{ slug?: string; categorySlug?: string }>).find((n) => n.slug && n.categorySlug);
    expect(entry, "news.json must contain at least one routable entry").toBeTruthy();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
    supabaseResult.value = { data: null, error: { code: "500", message: "simulated DB failure" } };
    const failing = await resolveFlatNewsOutcome("fa", String(entry!.slug));
    expect(failing.kind).toBe("UPSTREAM_TEMPORARY_ERROR");
    if (failing.kind === "UPSTREAM_TEMPORARY_ERROR") expect(failing.status).toBe(503);
    supabaseResult.value = { data: null, error: { code: "PGRST116", message: "0 rows" } };
    expect((await resolveFlatNewsOutcome("fa", String(entry!.slug))).kind).toBe("RESOLVED");
    vi.unstubAllEnvs();
  });
});
