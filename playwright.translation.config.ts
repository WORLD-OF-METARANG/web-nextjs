import baseConfig from "./playwright.config";

// The crawl runner reads the live Admin API to discover the currently active
// locales. The Next.js app server itself uses the deterministic local
// translation mock configured by playwright.config.ts, so a temporary Admin
// API timeout cannot replace the app's seven-locale metadata with fa/en only.
const translationAdminApiURL = (
  process.env.PLAYWRIGHT_TRANSLATION_API_URL || "https://admin.metarang.com"
).replace(/\/+$/, "");

process.env.PLAYWRIGHT_TRANSLATION_API_URL = translationAdminApiURL;

export default baseConfig;
