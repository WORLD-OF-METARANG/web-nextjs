import { existsSync, readFileSync, appendFileSync } from "node:fs";
import path from "node:path";

const summaryPath = process.env.GITHUB_STEP_SUMMARY;
if (!summaryPath) {
  console.log("GITHUB_STEP_SUMMARY is unavailable; Lighthouse artifact remains the detailed report.");
  process.exit(0);
}

const manifestPath = path.resolve("lighthouse-reports/manifest.json");
if (!existsSync(manifestPath)) {
  appendFileSync(summaryPath, [
    "## Lighthouse CI — Issue #126",
    "",
    "**Result:** FAIL · **Reports:** 0 · **Passed checks:** 0 · **Failed checks:** unavailable (Lighthouse manifest missing).",
    "",
    "Lighthouse did not produce a filesystem manifest. Check the Lighthouse step logs and the `lighthouse-ci-reports` artifact for partial collection output.",
    "",
  ].join("\n"));
  process.exit(0);
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const matrixPath = path.resolve(".lighthouseci/route-matrix.json");
const matrix = existsSync(matrixPath) ? JSON.parse(readFileSync(matrixPath, "utf8")) : { routes: [] };
const routeByPath = new Map((matrix.routes || []).map((route) => {
  const url = new URL(route.url);
  return [url.pathname, route.pattern];
}));

const safe = (value) => String(value ?? "—")
  .replace(/[\\|]/g, (character) => character === "\\" ? "\\\\" : "\\|")
  .replace(/[\r\n]+/g, " ");

const percent = (value) => Number.isFinite(value) ? String(Math.round(value * 100)) : "—";
const metric = (report, id) => {
  const audit = report?.audits?.[id];
  if (!audit) return "—";
  if (audit.displayValue) return audit.displayValue;
  if (Number.isFinite(audit.numericValue)) {
    if (id === "cumulative-layout-shift") return audit.numericValue.toFixed(3);
    return `${Math.round(audit.numericValue)} ms`;
  }
  return "—";
};

const thresholds = {
  performance: 0.95,
  accessibility: 1,
  "best-practices": 1,
  seo: 1,
};
const stats = Object.fromEntries(Object.keys(thresholds).map((key) => [key, { passed: 0, failed: 0 }]));
const rows = [];
const metricThresholds = { "first-contentful-paint": 299.999, interactive: 299.999 };
const metricStats = Object.fromEntries(Object.keys(metricThresholds).map((key) => [key, { passed: 0, failed: 0 }]));
let accessibilityAuditFailures = 0;
let invalidReports = 0;

for (const item of manifest) {
  const url = new URL(item.url);
  const locale = url.pathname.split("/").filter(Boolean)[0] || "—";
  const profile = url.searchParams.get("lhci-device") || "unknown";
  let report = null;
  if (item.jsonPath && existsSync(item.jsonPath)) {
    try { report = JSON.parse(readFileSync(item.jsonPath, "utf8")); } catch {}
  }
  if (!report) invalidReports += 1;

  const scores = item.summary || {};
  for (const [id, maximum] of Object.entries(metricThresholds)) {
    const value = report?.audits?.[id]?.numericValue;
    if (Number.isFinite(value) && value <= maximum) metricStats[id].passed += 1;
    else metricStats[id].failed += 1;
  }
  const accessibilityRefs = report?.categories?.accessibility?.auditRefs || [];
  const failedAccessibilityAudits = accessibilityRefs.filter(({ id }) => {
    const audit = report?.audits?.[id];
    return !audit || (typeof audit.score === "number" && audit.score < 1);
  });
  accessibilityAuditFailures += failedAccessibilityAudits.length;

  const values = {
    performance: scores.performance,
    accessibility: scores.accessibility,
    "best-practices": scores["best-practices"],
    seo: scores.seo,
  };
  for (const [category, threshold] of Object.entries(thresholds)) {
    const categoryPass = Number.isFinite(values[category]) && values[category] >= threshold;
    const auditPass = category !== "accessibility" || failedAccessibilityAudits.length === 0;
    if (categoryPass && auditPass) stats[category].passed += 1;
    else stats[category].failed += 1;
  }

  rows.push({
    locale,
    profile,
    pattern: routeByPath.get(url.pathname) || url.pathname,
    url: item.url,
    performance: percent(scores.performance),
    accessibility: percent(scores.accessibility),
    bestPractices: percent(scores["best-practices"]),
    seo: percent(scores.seo),
    fcp: metric(report, "first-contentful-paint"),
    tti: metric(report, "interactive"),
    lcp: metric(report, "largest-contentful-paint"),
    tbt: metric(report, "total-blocking-time"),
    cls: metric(report, "cumulative-layout-shift"),
    accessibilityFailures: failedAccessibilityAudits.length,
  });
}

const expectedReports = matrix.expectedAudits ?? manifest.length;
const coverageFailures = Math.max(0, expectedReports - manifest.length) + Math.max(0, manifest.length - expectedReports);
const categoryPasses = Object.values(stats).reduce((sum, item) => sum + item.passed, 0);
const categoryFailures = Object.values(stats).reduce((sum, item) => sum + item.failed, 0);
const metricPasses = Object.values(metricStats).reduce((sum, item) => sum + item.passed, 0);
const metricFailures = Object.values(metricStats).reduce((sum, item) => sum + item.failed, 0);
const totalChecks = categoryPasses + categoryFailures + metricPasses + metricFailures + coverageFailures + invalidReports;
const allPassed = categoryFailures === 0 && metricFailures === 0 && coverageFailures === 0 && invalidReports === 0;
const status = allPassed ? "PASS" : "FAIL";

const categoryLine = (label, key, thresholdLabel) => {
  const value = stats[key];
  return `- **${label}:** ${value.passed}/${rows.length} passed, ${value.failed}/${rows.length} failed (required: ${thresholdLabel})`;
};

const lines = [
  "## Lighthouse CI — Issue #126",
  "",
  `**Overall: ${status}** · **Reports:** ${manifest.length}/${expectedReports} · **Passed checks:** ${categoryPasses}/${totalChecks} · **Failed checks:** ${categoryFailures + metricFailures + coverageFailures + invalidReports}`,
  "",
  "### Test results",
  categoryLine("SEO", "seo", "100%"),
  categoryLine("Accessibility", "accessibility", "100% plus every automated Accessibility audit passing"),
  categoryLine("Best Practices", "best-practices", "100%"),
  categoryLine("Performance", "performance", "at least 95%"),
  `- **FCP <300 ms:** ${metricStats["first-contentful-paint"].passed}/${rows.length} passed, ${metricStats["first-contentful-paint"].failed}/${rows.length} failed.`,
  `- **TTI <300 ms:** ${metricStats.interactive.passed}/${rows.length} passed, ${metricStats.interactive.failed}/${rows.length} failed; missing TTI values fail the gate.`,
  `- **Accessibility audit findings:** ${accessibilityAuditFailures} failed automated audits; no findings are waived.`,
  `- **Coverage / report integrity:** ${manifest.length}/${expectedReports} reports; ${coverageFailures + invalidReports} coverage or invalid-report failures.`,
  "",
  "Quality gates: Performance ≥ 95; FCP <300 ms; TTI <300 ms; Accessibility = 100 and every automated Accessibility audit passes; Best Practices = 100; SEO = 100. Missing FCP/TTI values fail. LCP/TBT/CLS budgets remain warnings. No Accessibility audit is waived.",
  "",
  "| Locale | Profile | Page archetype | Performance | Accessibility | Best Practices | SEO | Accessibility audit failures | FCP | TTI | LCP | TBT | CLS |",
  "|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
  ...rows.map((row) => `|${safe(row.locale)}|${safe(row.profile)}|${safe(row.pattern)}|${row.performance}|${row.accessibility}|${row.bestPractices}|${row.seo}|${row.accessibilityFailures}|${safe(row.fcp)}|${safe(row.tti)}|${safe(row.lcp)}|${safe(row.tbt)}|${safe(row.cls)}|`),
  "",
  "Detailed per-page HTML/JSON reports are available in the `lighthouse-ci-reports` artifact.",
  "",
];
appendFileSync(summaryPath, `${lines.join("\n")}\n`, "utf8");
console.log(`Wrote the Lighthouse pass/fail summary and ${rows.length} per-page rows to GitHub Actions.`);
