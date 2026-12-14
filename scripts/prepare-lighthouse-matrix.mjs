import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const inventoryPath = path.join(root, "tests/fixtures/seo-route-inventory.json");
const inventory = JSON.parse(await readFile(inventoryPath, "utf8"));

if (!Array.isArray(inventory.routes) || inventory.routes.length !== 47) {
  throw new Error(`Expected 47 crawled route samples; found ${inventory.routes?.length ?? 0}.`);
}
const uniquePaths = new Set(inventory.routes.map((route) => route.path));
const uniquePatterns = new Set(inventory.routes.map((route) => route.pattern));
const lighthouseRoutes = inventory.routes.filter((route) => route.lighthouse);
const lighthousePatterns = new Set(lighthouseRoutes.map((route) => route.pattern));

if (uniquePaths.size !== inventory.routes.length) {
  throw new Error("The SEO route inventory contains duplicate paths.");
}
if (uniquePatterns.size !== 30 || lighthouseRoutes.length !== 30 || lighthousePatterns.size !== 30) {
  throw new Error(
    `Expected exactly one Lighthouse sample for each of 30 route archetypes; found ${lighthouseRoutes.length} samples and ${lighthousePatterns.size} unique patterns.`,
  );
}
for (const route of inventory.routes) {
  if (typeof route.pattern !== "string" || !route.pattern.startsWith("/")) {
    throw new Error(`Invalid route pattern in SEO inventory: ${JSON.stringify(route)}`);
  }
}
for (const route of lighthouseRoutes) {
  if (!uniquePaths.has(route.path)) {
    throw new Error(`Lighthouse sample is not present in the crawl inventory: ${route.path}`);
  }
}

const localeLayoutPath = path.join(root, "src/app/[lang]/layout.tsx");
const localeLayout = await readFile(localeLayoutPath, "utf8");
if (!/<html\\b[^>]*className="dark"/s.test(localeLayout)) {
  throw new Error('Lighthouse dark-theme preflight failed: the locale layout must render an <html> element with className="dark".');
}

const locales = inventory.lighthouseLocales;
const deviceProfiles = inventory.deviceProfiles;
if (!Array.isArray(locales) || locales.join(",") !== "fa,en") {
  throw new Error("Lighthouse must cover the approved RTL/LTR locales: fa and en.");
}
if (!Array.isArray(deviceProfiles) || deviceProfiles.join(",") !== "mobile,desktop") {
  throw new Error("Lighthouse must cover both mobile and desktop profiles.");
}

const origin = process.env.LHCI_BASE_URL || "http://127.0.0.1:5175";
const routes = lighthouseRoutes.map((route) => ({
  pattern: route.pattern,
  samplePath: route.path,
}));
const urls = locales.flatMap((locale) =>
  routes.map((route) => ({
    locale,
    pattern: route.pattern,
    samplePath: route.samplePath,
    url: new URL(`/${locale}${route.samplePath === "/" ? "" : route.samplePath}`, origin).href,
  })),
);

const outputDirectory = path.join(root, ".lighthouseci");
await mkdir(outputDirectory, { recursive: true });
const outputPath = path.join(outputDirectory, "route-matrix.json");
await writeFile(outputPath, JSON.stringify({
  generatedAt: new Date().toISOString(),
  sourceManifest: "tests/fixtures/seo-route-inventory.json",
  localeDirections: { fa: "rtl", en: "ltr" },
  theme: "dark",
  deviceProfiles,
  archetypeCount: uniquePatterns.size,
  localeCount: locales.length,
  expectedAudits: urls.length * deviceProfiles.length,
  routes: urls,
}, null, 2) + "\n");

console.log(`Lighthouse matrix: ${uniquePatterns.size} archetypes × ${locales.length} locales × ${deviceProfiles.length} device profiles = ${urls.length * deviceProfiles.length} audits.`);
console.log(`Route matrix saved to ${outputPath}`);
