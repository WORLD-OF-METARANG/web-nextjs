import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config.js";

describe("retired static-site .html URLs", () => {
  it("are not redirected anywhere, so they stay 404", async () => {
    const redirects = await nextConfig.redirects!();

    expect(redirects.filter((rule) => rule.source.includes(".html"))).toEqual([]);
  });
});
