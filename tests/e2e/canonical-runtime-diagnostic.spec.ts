import { expect, test } from "@playwright/test";

const sampleRoutes = ["/zh/news/categories", "/ja/whitepaper", "/tr/citizens"] as const;
const htmlLimitedUserAgent = "facebookexternalhit/1.1";

type CanonicalSnapshot = {
  count: number;
  headCount: number;
  bodyCount: number;
  elements: Array<{
    href: string | null;
    parent: string | null;
    parentId: string | null;
    outerHTML: string;
  }>;
};

function rawCanonicalTags(html: string) {
  const lowerHtml = html.toLowerCase();
  const headStart = lowerHtml.indexOf("<head");
  const headEnd = lowerHtml.indexOf("</head>");

  return [...html.matchAll(/<link\b[^>]*>/gi)]
    .filter(([tag]) => /\brel\s*=\s*["']canonical["']/i.test(tag))
    .map((match) => {
      const tag = match[0];
      const offset = match.index ?? -1;

      return {
        tag,
        offset,
        location:
          headStart >= 0 && headEnd >= 0 && offset >= headStart && offset < headEnd
            ? "head"
            : "body-or-outside-head",
      };
    });
}

function canonicalOccurrences(html: string) {
  const matches = [...html.matchAll(/canonical/gi)];
  return matches.slice(0, 30).map((match) => {
    const offset = match.index ?? 0;
    return html.slice(Math.max(0, offset - 180), Math.min(html.length, offset + 260))
      .replace(/\s+/g, " ")
      .slice(0, 440);
  });
}

test.describe("canonical runtime diagnostic @seo", () => {
  test.setTimeout(8 * 60_000);

  for (const routePath of sampleRoutes) {
    for (const javaScriptEnabled of [false, true]) {
      test(`${routePath} canonical count with JavaScript ${javaScriptEnabled ? "enabled" : "disabled"}`, async ({
        browser,
      }) => {
        const baseURL = process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:5175";
        const context = await browser.newContext({
          baseURL,
          javaScriptEnabled,
          userAgent: htmlLimitedUserAgent,
          viewport: { width: 1280, height: 720 },
        });
        // Match the production crawl's network isolation: local app/API traffic is
        // allowed, while external browser requests are aborted.
        await context.route("**/*", (route) => {
          const url = new URL(route.request().url());
          const isLocal =
            url.hostname === "127.0.0.1" ||
            url.hostname === "localhost" ||
            url.protocol === "data:" ||
            url.protocol === "blob:";
          return isLocal ? route.continue() : route.abort();
        });

        const page = await context.newPage();
        await page.addInitScript(() => {
          const trace: Array<Record<string, unknown>> = [];
          (window as Window & { __canonicalTrace?: Array<Record<string, unknown>> }).__canonicalTrace = trace;
          const isCanonical = (node: Node | null): node is HTMLLinkElement => {
            if (!(node instanceof Element)) return false;
            if (node.matches('link[rel="canonical"]')) return true;
            return Boolean(node.querySelector('link[rel="canonical"]'));
          };
          const describe = (node: Node) => ({
            html: node instanceof Element ? node.outerHTML : node.nodeName,
            parent: node.parentNode instanceof Element ? node.parentNode.tagName : node.parentNode?.nodeName,
          });
          for (const method of ["appendChild", "insertBefore", "replaceChild"] as const) {
            const original = Node.prototype[method] as (...args: Node[]) => Node;
            (Node.prototype as unknown as Record<string, unknown>)[method] = function (...args: Node[]) {
              if (isCanonical(args[0] || null)) {
                trace.push({ kind: method, time: performance.now(), node: describe(args[0]), stack: new Error().stack });
              }
              return original.apply(this, args);
            };
          }
          const observer = new MutationObserver((records) => {
            for (const record of records) {
              for (const node of Array.from(record.addedNodes)) {
                if (isCanonical(node)) trace.push({ kind: "mutation-added", time: performance.now(), node: describe(node) });
              }
              for (const node of Array.from(record.removedNodes)) {
                if (isCanonical(node)) trace.push({ kind: "mutation-removed", time: performance.now(), node: describe(node) });
              }
            }
          });
          observer.observe(document, { childList: true, subtree: true });
        });
        const consoleMessages: string[] = [];
        const pageErrors: string[] = [];
        const failedRequests: string[] = [];

        page.on("console", (message) => {
          if (message.type() === "error") consoleMessages.push(message.text());
        });
        page.on("pageerror", (error) => pageErrors.push(error.stack || error.message));
        page.on("requestfailed", (request) => {
          failedRequests.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText || "unknown"}`);
        });

        try {
          const response = await page.goto(routePath, {
            waitUntil: "domcontentloaded",
            timeout: 60_000,
          });
          expect(response, `${routePath} must return a document response`).not.toBeNull();
          expect(response!.status(), `${routePath} must return HTTP 200`).toBe(200);

          // Mirror the production crawl's observation window: it waits for the
          // rendered main content, title, and description before reading canonical.
          // A fixed 2s wait can miss late metadata reconciliation and produce a false pass.
          if (javaScriptEnabled) {
            await page.locator("main").first().waitFor({ state: "visible", timeout: 10_000 });
            await expect.poll(() => page.title(), { timeout: 35_000 }).not.toBe("");
            await expect.poll(
              async () => (await page.locator('meta[name="description"]').first().getAttribute("content").catch(() => ""))?.trim() || "",
              { timeout: 35_000 },
            ).not.toBe("");
            await page.waitForTimeout(1_500);
          }

          const rawHtml = await response!.text();
          const dom: CanonicalSnapshot = await page.evaluate(() => {
            const elements = [...document.querySelectorAll('link[rel="canonical"]')];
            return {
              count: elements.length,
              headCount: document.head.querySelectorAll('link[rel="canonical"]').length,
              bodyCount: document.body.querySelectorAll('link[rel="canonical"]').length,
              elements: elements.map((element) => ({
                href: element.getAttribute("href"),
                parent: element.parentElement?.tagName.toLowerCase() || null,
                parentId: element.parentElement?.id || null,
                outerHTML: element.outerHTML,
              })),
              trace: (window as Window & { __canonicalTrace?: Array<Record<string, unknown>> }).__canonicalTrace || [],
            };
          });

          console.log("[canonical-runtime-diagnostic]", JSON.stringify({
            routePath,
            javaScriptEnabled,
            userAgent: htmlLimitedUserAgent,
            status: response!.status(),
            rawResponse: {
              byteLength: Buffer.byteLength(rawHtml),
              canonicalTags: rawCanonicalTags(rawHtml),
              canonicalOccurrences: canonicalOccurrences(rawHtml),
              nextFlightMarkers: {
                selfClosingScript: rawHtml.includes("$RC(") || rawHtml.includes("$RS("),
                flightData: rawHtml.includes("self.__next_f.push"),
                escapedCanonical: /canonical.{0,80}(?:\\u003c|&lt;)/i.test(rawHtml),
              },
            },
            dom,
            consoleErrors: consoleMessages.slice(0, 20),
            pageErrors: pageErrors.slice(0, 20),
            failedRequests: failedRequests.slice(0, 20),
          }));

          expect(rawCanonicalTags(rawHtml), `${routePath} raw HTML must contain exactly one canonical link; inspect the diagnostic payload`).toHaveLength(1);
          expect(dom.count, `${routePath} final DOM must contain exactly one canonical link; inspect the diagnostic payload`).toBe(1);
        } finally {
          await context.close();
        }
      });
    }
  }
});
