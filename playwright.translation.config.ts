import baseConfig from "./playwright.config";

// SEO crawls discover active locales from the live Admin translations API.
// The Next.js server must use that exact same source as well; otherwise the
// build can emit one locale set and the browser server can append a second
// set from the local mock, producing duplicate hreflang links.
const translationAdminApiURL = (
  process.env.PLAYWRIGHT_TRANSLATION_API_URL || "https://admin.metarang.com"
).replace(/\/+$/, "");

process.env.PLAYWRIGHT_TRANSLATION_API_URL = translationAdminApiURL;

// Keep application APIs on the local mock, but override translation metadata
// only for the Next.js server used by this translation/SEO test configuration.
const webServers = Array.isArray(baseConfig.webServer)
  ? baseConfig.webServer
  : baseConfig.webServer
    ? [baseConfig.webServer]
    : [];

for (const server of webServers) {
  if (server.command.includes("start-playwright-standalone")) {
    server.env = {
      ...server.env,
      TRANSLATION_ADMIN_API_BASE_URL: translationAdminApiURL,
    };
  }
}

export default baseConfig;
