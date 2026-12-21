import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { GET as getInspector, DELETE as deleteInspector } from "../../app/api/dev/webhook-inspector/route";
import {
  computeWebhookHmacSignature,
  handleWebhookPost,
  verifyWebhookSignature,
} from "./handleWebhookPost";
import { sanitizeHtml } from "../../components/utils/sanitizeHtml";

const REPO_ROOT = path.resolve(process.cwd());

describe("web-nextjs Wave 1 Security & Hygiene Remediation (SEC-WN-01..05, DEBT-WN-01)", () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...origEnv };
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it("SEC-WN-01: blocks /api/dev/webhook-inspector in production and enforces Bearer token/admin auth", async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    process.env.WEBHOOK_INSPECTOR_ENABLED = "true";
    process.env.WEBHOOK_INSPECTOR_TOKEN = "super-secret-inspector";

    const prodReq = new NextRequest("http://localhost:5175/api/dev/webhook-inspector", {
      headers: { Authorization: "Bearer super-secret-inspector" },
    });
    const prodResp = await getInspector(prodReq);
    expect(prodResp.status).toBe(404);

    (process.env as Record<string, string | undefined>).NODE_ENV = "test";
    const anonReq = new NextRequest("http://localhost:5175/api/dev/webhook-inspector");
    const anonResp = await getInspector(anonReq);
    expect(anonResp.status).toBe(403);

    const badTokenReq = new NextRequest("http://localhost:5175/api/dev/webhook-inspector", {
      headers: { Authorization: "Bearer wrong-token" },
    });
    expect((await deleteInspector(badTokenReq)).status).toBe(403);

    const validReq = new NextRequest("http://localhost:5175/api/dev/webhook-inspector", {
      headers: { Authorization: "Bearer super-secret-inspector" },
    });
    const okResp = await getInspector(validReq);
    expect(okResp.status).toBe(200);
  });

  it("SEC-WN-03 & DEBT-WN-01: verifies HMAC-SHA256 webhook signatures in constant time and deduplicates routes", async () => {
    process.env.CACHE_INVALIDATION_HMAC_SECRET = "hmac-test-secret-01";
    process.env.WEBHOOK_SECRET = "legacy-secret-01";

    const body = JSON.stringify({ event: "cache.invalidate", scope: "news" });
    const sig = computeWebhookHmacSignature(body, "hmac-test-secret-01");
    expect(verifyWebhookSignature(body, sig, "hmac-test-secret-01")).toBe(true);
    expect(verifyWebhookSignature(body, "sha256=" + "0".repeat(64), "hmac-test-secret-01")).toBe(false);

    const badReq = new NextRequest("http://localhost:5175/api/webhook", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-webhook-signature-256": "sha256=" + "a".repeat(64),
      },
      body,
    });
    expect((await handleWebhookPost(badReq)).status).toBe(401);

    const goodReq = new NextRequest("http://localhost:5175/api/webhook", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-webhook-signature-256": sig,
      },
      body,
    });
    const goodRes = await handleWebhookPost(goodReq);
    expect(goodRes.status).toBe(200);

    const rootRoute = fs.readFileSync(path.join(REPO_ROOT, "src/app/api/webhook/route.ts"), "utf8");
    const langRoute = fs.readFileSync(path.join(REPO_ROOT, "src/app/[lang]/api/webhook/route.ts"), "utf8");
    expect(rootRoute).toContain("handleWebhookPost");
    expect(langRoute).toContain("handleWebhookPost");
    expect(fs.existsSync(path.join(REPO_ROOT, "env.example"))).toBe(false);
    const dotEnvExample = fs.readFileSync(path.join(REPO_ROOT, ".env.example"), "utf8");
    expect(dotEnvExample).toContain("MOCK_ACTIVE_LANGUAGES=fa,en,ar,ru,zh,tr,ja");
  });

  it("SEC-WN-02: next.config.js emits security headers, restricts /lang CORS, and drops http:// prod image hosts", async () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const nextConfig = require(path.join(REPO_ROOT, "next.config.js"));
    const headerRules = await nextConfig.headers();
    const globalRule = headerRules.find((r: { source: string }) => r.source === "/(.*)");
    expect(globalRule).toBeDefined();
    const headerKeys = new Set(globalRule.headers.map((h: { key: string }) => h.key));
    for (const reqKey of [
      "Content-Security-Policy",
      "Strict-Transport-Security",
      "X-Frame-Options",
      "X-Content-Type-Options",
      "Referrer-Policy",
      "Permissions-Policy",
    ]) {
      expect(headerKeys.has(reqKey)).toBe(true);
    }

    const langRule = headerRules.find((r: { source: string }) => r.source === "/lang/:path*");
    const acao = langRule.headers.find((h: { key: string }) => h.key === "Access-Control-Allow-Origin");
    expect(acao.value).not.toBe("*");

    const prodHttp = nextConfig.images.remotePatterns.filter(
      (p: { protocol: string; hostname: string }) => p.protocol === "http" && p.hostname !== "localhost",
    );
    expect(prodHttp).toHaveLength(0);
  });

  it("SEC-WN-04: sanitizeHtml strips XSS payloads and all 6 vulnerable components invoke sanitizeHtml", () => {
    const payload = '<p>Safe</p><script>alert(1)</script><img src=x onerror=alert(2)><a href="javascript:alert(3)">bad</a>';
    const cleaned = sanitizeHtml(payload).html;
    expect(cleaned).toContain("<p>Safe</p>");
    expect(cleaned).not.toContain("<script");
    expect(cleaned).not.toContain("onerror");
    expect(cleaned).not.toContain("javascript:");

    const files = [
      "src/components/ui/Accordion/Accordion.tsx",
      "src/components/templates/firstpage/versionContent.tsx",
      "src/components/features/video/SingleVideoDetailsModule.tsx",
      "src/components/templates/verion/versionDescriptionBox.tsx",
      "src/components/templates/envent/EventList.tsx",
      "src/components/templates/envent/SingleEvent.tsx",
    ];
    for (const rel of files) {
      const src = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
      expect(src, `${rel} must use SafeHtml`).toContain("SafeHtml");
      expect(src, `${rel} must not use dangerouslySetInnerHTML`).not.toContain("dangerouslySetInnerHTML");
    }
  });

  it("SEC-WN-05: metarang-core.yml queues ai-spec-gate after security-gate and layout sets dir on <html>", () => {
    const wf = fs.readFileSync(path.join(REPO_ROOT, ".github/workflows/metarang-core.yml"), "utf8");
    expect(wf).toContain("needs: [governance, security-gate]");
    expect(wf).toContain("reusable-arbitration-gate.yml@v2");
    expect(wf).not.toMatch(/(?<!\{)\$\{\s*secrets\./);

    const layout = fs.readFileSync(path.join(REPO_ROOT, "src/app/[lang]/layout.tsx"), "utf8");
    expect(layout).toMatch(/<html[\s\S]*?dir=\{htmlDir\}/);
  });

  it("permits legitimate embedded iframes (Aparat, YouTube, Google Maps) and MetaRang/IRPSC SSO form-action origins in CSP without weakening frame-ancestors", () => {
    const nextCfg = fs.readFileSync(path.join(REPO_ROOT, "next.config.js"), "utf8");
    expect(nextCfg).toContain("frame-src 'self' https://www.aparat.com https://www.youtube.com https://www.google.com https://*.irpsc.com https://*.metarang.com");
    expect(nextCfg).toContain("form-action 'self' https://*.irpsc.com https://*.metarang.com");
    expect(nextCfg).toContain("frame-ancestors 'none'");
    expect(nextCfg).toContain("object-src 'none'");
  });
});
