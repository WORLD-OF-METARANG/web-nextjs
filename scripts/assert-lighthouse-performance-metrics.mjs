import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const manifestPath = path.resolve("lighthouse-reports/manifest.json");
const matrixPath = path.resolve(".lighthouseci/route-matrix.json");
const LIMIT_MS = 300;

function fail(message) {
  console.error(`[Lighthouse performance metric gate] FAIL: ${message}`);
  process.exitCode = 1;
}

if (!existsSync(manifestPath)) {
  fail("Lighthouse report manifest is missing; FCP/TTI validation cannot pass.");
  process.exit(1);
}
if (!existsSync(matrixPath)) {
  fail("The route matrix is missing; expected report coverage cannot be verified.");
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const matrix = JSON.parse(readFileSync(matrixPath, "utf8"));
const expectedCount = matrix.expectedAudits;
if (!Number.isInteger(expectedCount) || expectedCount < 1) {
  fail("The route matrix does not declare a valid expectedAudits count.");
  process.exit(1);
}
if (!Array.isArray(manifest) || manifest.length !== expectedCount) {
  fail(`Expected ${expectedCount} Lighthouse reports, received ${manifest?.length ?? 0}.`);
}

const expected = new Set();
for (const route of matrix.routes ?? []) {
  const base = new URL(route.url);
  for (const profile of matrix.deviceProfiles ?? []) {
    const url = new URL(base);
    url.searchParams.set("lhci-device", profile);
    expected.add(url.href);
  }
}

const seen = new Set();
const metrics = [
  ["first-contentful-paint", "FCP"],
  ["interactive", "TTI"],
];
const stats = Object.fromEntries(metrics.map(([id]) => [id, { passed: 0, failed: 0 }]));

for (const item of manifest ?? []) {
  if (!item.jsonPath || !existsSync(item.jsonPath)) {
    fail(`Missing JSON report for ${item.url ?? "unknown URL"}.`);
    for (const [id] of metrics) stats[id].failed += 1;
    continue;
  }

  let report;
  try {
    report = JSON.parse(readFileSync(item.jsonPath, "utf8"));
  } catch (error) {
    fail(`Could not parse report for ${item.url ?? "unknown URL"}: ${error.message}`);
    for (const [id] of metrics) stats[id].failed += 1;
    continue;
  }

  let url;
  try {
    url = new URL(item.url).href;
  } catch {
    fail(`Invalid report URL: ${item.url}`);
    for (const [id] of metrics) stats[id].failed += 1;
    continue;
  }
  if (!expected.has(url)) fail(`Unexpected report outside the route/device matrix: ${url}`);
  if (seen.has(url)) fail(`Duplicate Lighthouse report: ${url}`);
  seen.add(url);

  for (const [id, label] of metrics) {
    const value = report.audits?.[id]?.numericValue;
    if (!Number.isFinite(value)) {
      stats[id].failed += 1;
      fail(`${url}: ${label} metric is missing or has no numericValue; a missing metric is not a pass.`);
    } else if (value >= LIMIT_MS) {
      stats[id].failed += 1;
      fail(`${url}: ${label} is ${value.toFixed(1)} ms; required value is strictly below ${LIMIT_MS} ms.`);
    } else {
      stats[id].passed += 1;
    }
  }
}

for (const url of expected) {
  if (!seen.has(url)) fail(`Missing Lighthouse report for expected route/device pair: ${url}`);
}

for (const [id, label] of metrics) {
  const value = stats[id];
  console.log(`[Lighthouse performance metric gate] ${label}: ${value.passed} passed / ${value.failed} failed (strictly below ${LIMIT_MS} ms).`);
}

if (process.exitCode !== 1) {
  console.log("[Lighthouse performance metric gate] PASS: every report meets both FCP and TTI budgets.");
}
