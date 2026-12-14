import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";
import routeInventory from "../fixtures/seo-route-inventory.json";
import { auditJsonLdScripts } from "../../src/test/seo-metadata-audit";

const translationAdminApiURL = (
  process.env.PLAYWRIGHT_TRANSLATION_API_URL || "https://admin.metarang.com"
).replace(/\/+$/, "");

type ActiveLanguage = { code: string };

test.describe("JSON-LD route validation @schema", () => {
  test("extracts and validates JSON-LD from every public route in every active language", async ({
    request,
  }) => {
    test.setTimeout(20 * 60_000);

    const failures: string[] = [];
    const payloads: Array<{ locations: string[]; jsonld: Record<string, unknown> }> = [];
    const checkedRoutes: Array<{ locale: string; route: string; scriptCount: number }> = [];

    let languages: ActiveLanguage[] = [];
    try {
      const response = await request.get(
        `${translationAdminApiURL}/api/translations?active=true`,
        { timeout: 15_000 },
      );
      if (response.status() !== 200) {
        failures.push(`Active-language API returned HTTP ${response.status()}.`);
      } else {
        const body = await response.json() as { data?: unknown };
        if (!Array.isArray(body?.data)) {
          failures.push("Active-language API response must contain a data array.");
        } else {
          const seen = new Set<string>();
          for (const item of body.data) {
            const code = (item as { code?: unknown })?.code;
            if (typeof code !== "string" || !/^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/.test(code)) {
              failures.push("Active-language API returned a missing or invalid language code.");
              continue;
            }
            if (seen.has(code)) {
              failures.push(`Active-language API returned duplicate language code "${code}".`);
              continue;
            }
            seen.add(code);
            languages.push({ code });
          }
        }
      }
    } catch (error) {
      failures.push(`Could not load active languages: ${error instanceof Error ? error.message : String(error)}`);
    }

    for (const requiredLocale of ["fa", "en"]) {
      if (!languages.some((language) => language.code === requiredLocale)) {
        failures.push(`Required locale "${requiredLocale}" is missing from the active-language API.`);
      }
    }
    if (languages.length === 0) failures.push("No active languages were available for JSON-LD validation.");

    const routes = routeInventory.routes;
    if (!Array.isArray(routes) || routes.length !== 47) {
      failures.push(`Expected 47 public route samples; found ${routes?.length ?? 0}.`);
    }

    for (const language of languages) {
      for (const route of routes) {
        const routeUrl = `/${language.code}${route.path === "/" ? "" : route.path}`;
        try {
          const response = await request.get(routeUrl, { timeout: 20_000 });
          if (response.status() !== 200) {
            failures.push(`${routeUrl}: expected HTTP 200, received ${response.status()}.`);
            checkedRoutes.push({ locale: language.code, route: route.path, scriptCount: 0 });
            continue;
          }

          const html = await response.text();
          const scripts = [...html.matchAll(
            /<script\b[^>]*type\s*=\s*(?:"application\/ld\+json"|'application\/ld\+json')[^>]*>([\s\S]*?)<\/script>/gi,
          )].map((match) => match[1] ?? "");
          checkedRoutes.push({ locale: language.code, route: route.path, scriptCount: scripts.length });

          const structuralErrors = auditJsonLdScripts(scripts);
          for (const error of structuralErrors) failures.push(`${routeUrl}: ${error}`);

          for (const source of scripts) {
            try {
              const parsed: unknown = JSON.parse(source);
              const nodes = Array.isArray(parsed) ? parsed : [parsed];
              for (const node of nodes) {
                if (node && typeof node === "object" && !Array.isArray(node)) {
                  payloads.push({ locations: [routeUrl], jsonld: node as Record<string, unknown> });
                }
              }
            } catch {
              // The structural validator above records the parse error.
            }
          }
        } catch (error) {
          failures.push(`${routeUrl}: request failed: ${error instanceof Error ? error.message : String(error)}`);
          checkedRoutes.push({ locale: language.code, route: route.path, scriptCount: 0 });
        }
      }
    }

    const outputDirectory = path.resolve("schema-validation");
    await mkdir(outputDirectory, { recursive: true });
    const report = {
      generatedAt: new Date().toISOString(),
      languageCodes: languages.map((language) => language.code),
      routeCount: routes.length,
      expectedPageCount: languages.length * routes.length,
      checkedPageCount: checkedRoutes.length,
      payloadCount: payloads.length,
      checkedRoutes,
      failures,
    };
    const inputPath = path.join(outputDirectory, "schemaorg-input.json");
    await writeFile(inputPath, JSON.stringify({ generatedAt: report.generatedAt, payloads }, null, 2) + "\n", "utf8");
    const reportJson = JSON.stringify(report, null, 2);
    await writeFile(path.join(outputDirectory, "jsonld-route-report.json"), reportJson + "\n", "utf8");
    await test.info().attach("jsonld-route-report.json", {
      body: reportJson,
      contentType: "application/json",
    });

    console.log(
      `JSON-LD route validation: ${checkedRoutes.length}/${report.expectedPageCount} pages checked; ${payloads.length} payload(s); ${failures.length} failure(s).`,
    );
    expect(
      failures,
      `JSON-LD validation found ${failures.length} failure(s). See jsonld-route-report.json for locale, route, and diagnostics.`,
    ).toEqual([]);
  });
});
