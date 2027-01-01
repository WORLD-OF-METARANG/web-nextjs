import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const sourceBaseUrl = (process.env.TRANSLATION_SOURCE_API_URL || "https://admin.metarang.com").replace(/\/$/, "");
const expectedLocales = (process.env.SCHEMA_EXPECTED_ACTIVE_LOCALES || "fa,en,ar,ru,zh,tr,ja")
  .split(",")
  .map((locale) => locale.trim())
  .filter(Boolean);
const outputDirectory = resolve(process.env.CI_TRANSLATION_OUTPUT_DIR || ".tmp/ci-translations");
const metadataPath = resolve(process.env.CI_TRANSLATION_METADATA_FILE || ".tmp/ci-translations-metadata.json");
const localMockBaseUrl = process.env.CI_TRANSLATION_MOCK_BASE_URL || "http://127.0.0.1:9999";
const localePattern = /^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/;

if (expectedLocales.length === 0) {
  throw new Error("SCHEMA_EXPECTED_ACTIVE_LOCALES must be set to the expected comma-separated locale list.");
}

async function fetchJsonWithRetry(url, label) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) {
        const error = new Error(`${label} returned HTTP ${response.status}`);
        if (response.status !== 429 && response.status < 500) {
          error.retryable = false;
          throw error;
        }
        lastError = error;
      } else {
        const contentType = response.headers.get("content-type") || "";
        if (!contentType.toLowerCase().includes("application/json")) {
          throw new Error(`${label} must return application/json (received "${contentType || "missing content-type"}").`);
        }
        return await response.json();
      }
    } catch (error) {
      lastError = error;
      if (error?.retryable === false || attempt === 3) break;
    }
    if (attempt < 3) await new Promise((resolveDelay) => setTimeout(resolveDelay, attempt * 750));
  }
  throw new Error(`${label} failed after 3 attempts: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
}

const payload = await fetchJsonWithRetry(
  `${sourceBaseUrl}/api/translations?active=true`,
  "Active translations API",
);
if (!Array.isArray(payload?.data) || payload.data.length === 0) {
  throw new Error("Active translations API must return a non-empty data array.");
}

const seenLocales = new Set();
const languages = payload.data.map((item) => {
  const code = typeof item?.code === "string" ? item.code.trim() : "";
  if (!localePattern.test(code)) throw new Error(`Active translation record has an invalid locale code: "${code}".`);
  if (seenLocales.has(code)) throw new Error(`Active translations API returned duplicate locale "${code}".`);
  seenLocales.add(code);
  if (typeof item.file_url !== "string" || !item.file_url.trim()) {
    throw new Error(`Active locale "${code}" is missing file_url.`);
  }
  const fileUrl = new URL(item.file_url);
  if (!["http:", "https:"].includes(fileUrl.protocol)) {
    throw new Error(`Active locale "${code}" file_url must use HTTP or HTTPS.`);
  }
  return { ...item, code, file_url: fileUrl.href };
});

const actualLocales = languages.map(({ code }) => code);
const missing = expectedLocales.filter((code) => !actualLocales.includes(code));
const unexpected = actualLocales.filter((code) => !expectedLocales.includes(code));
if (missing.length || unexpected.length || actualLocales.length !== expectedLocales.length) {
  throw new Error(
    `Active locale configuration mismatch. Expected [${expectedLocales.join(", ")}]; API returned [${actualLocales.join(", ")}]. Missing: [${missing.join(", ")}]; unexpected: [${unexpected.join(", ")}].`,
  );
}
for (const required of ["fa", "en"]) {
  if (!seenLocales.has(required)) throw new Error(`Required locale "${required}" is not active.`);
}

mkdirSync(outputDirectory, { recursive: true });
const dictionaries = await Promise.all(languages.map(async (language) => {
  const dictionary = await fetchJsonWithRetry(language.file_url, `Translation dictionary "${language.code}"`);
  if (!dictionary || typeof dictionary !== "object" || Array.isArray(dictionary)) {
    throw new Error(`Translation dictionary "${language.code}" must be a JSON object.`);
  }
  writeFileSync(join(outputDirectory, `${language.code}.json`), JSON.stringify(dictionary), "utf8");
  return { code: language.code, content: JSON.stringify(dictionary) };
}));

const english = dictionaries.find(({ code }) => code === "en")?.content;
if (!english) throw new Error("English translation dictionary is required for fallback detection.");
const englishFallbacks = dictionaries.filter(({ code, content }) => code !== "en" && content === english).map(({ code }) => code);
if (englishFallbacks.length) {
  throw new Error(`These active locale dictionaries are identical to English: ${englishFallbacks.join(", ")}. Refusing to create misleading locale fixtures.`);
}

mkdirSync(dirname(metadataPath), { recursive: true });
writeFileSync(metadataPath, JSON.stringify(languages, null, 2), "utf8");

const environment = [
  `MOCK_ACTIVE_LANGUAGES=${actualLocales.join(",")}`,
  `MOCK_DICTIONARY_DIR=${outputDirectory}`,
  `MOCK_TRANSLATION_METADATA_FILE=${metadataPath}`,
  `TRANSLATION_ADMIN_API_BASE_URL=${localMockBaseUrl}`,
  `PLAYWRIGHT_TRANSLATION_API_URL=${localMockBaseUrl}`,
];
if (process.env.GITHUB_ENV) {
  appendFileSync(process.env.GITHUB_ENV, `${environment.join("\n")}\n`, "utf8");
} else {
  process.stdout.write(`Set these environment variables before starting the mock API:\n${environment.join("\n")}\n`);
}

process.stdout.write(
  `Prepared ${languages.length} locale dictionaries from ${sourceBaseUrl}; API locales match the expected CI matrix. Mock SSR and Playwright translation traffic will use ${localMockBaseUrl}.\n`,
);
