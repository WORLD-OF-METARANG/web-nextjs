# Issue #126 — Test-only validation contract

**Status:** implementation and CI validation in progress  
**Branch:** `fix/issue-126-schema-tests-clean`  
**PR:** [#225](https://github.com/WORLD-OF-METARANG/web-nextjs/pull/225)  
**Base:** `staging`

## Scope boundary

This branch changes test infrastructure only: GitHub Actions workflows, Playwright configuration, test scripts, test fixtures, test helpers, test dependencies, and test documentation. It does not change application pages, components, styles, or runtime business logic.

The previous branch/PR #219 is intentionally untouched.

## Coverage model

- Playwright SEO and JSON-LD crawl: 47 representative public route URLs, discovered against every active locale returned by the Admin translations API.
- Lighthouse: 30 distinct route archetypes, sampled in `fa` (RTL) and `en` (LTR), on mobile and desktop: **120 audits**.
- A single test-only route inventory is shared by the crawl and Lighthouse matrix to prevent the two suites from drifting independently.
- The Lighthouse job is invoked only after the isolated test job has completed, so SEO and schema checks finish before Lighthouse begins. Lighthouse still runs after a failed test job to preserve diagnostics.

## SEO and accessibility assertions

The locale crawl checks:

- Exactly one non-empty document title and one non-empty meta description.
- Existing project upper bounds: title at most 70 Unicode code points; description at most 160 Unicode code points.
- Exactly one absolute HTTP(S) canonical URL.
- Required Open Graph properties: `og:title`, `og:description`, `og:type`, and `og:url`; title/description consistency and `og:url` consistency with canonical.
- Exactly one H1 and no skipped heading levels.
- Exactly one absolute hreflang alternate for every active locale.
- At least one JSON-LD script per public route, valid JSON, a non-empty `@context`, and at least one non-empty `@type`.
- axe-core WCAG 2 A/AA and WCAG 2.1 A/AA automated violations, without route-specific waivers.

### Acceptance details still needing an explicit product decision

Issue #126 asks for minimum and maximum character ranges but does not state numeric lower bounds. The test preserves the pre-existing maximums (70/160) and rejects empty values; it does **not** invent minimum character counts.

The issue text also mentions FCP and TTI below 300 ms. TTI is not a current Lighthouse quality-gate metric, and a 300 ms FCP limit is not encoded as a hard assertion. Lighthouse instead enforces Performance >=95%, Best Practices 100%, SEO 100%, and Accessibility 100%, with FCP/LCP/TBT/CLS diagnostics retained in the report. The 300 ms statement needs explicit clarification before it can become a reliable CI acceptance criterion.

## JSON-LD validation layers

1. Unit tests cover JSON parsing, `@context`, `@type`, graph/array shapes, and malformed payloads.
2. Browser E2E fetches the raw server-rendered HTML for every route/active-locale pair, extracts every JSON-LD script, and writes the payload inventory.
3. The offline `@schemaorg-rs/wasm` validator checks Schema.org vocabulary diagnostics and emits JSON/Markdown reports plus Schema Beacon HTML inputs.
4. Schema Beacon runs with high-severity findings blocking the workflow.

This validates existing page output; it does not implement a JSON-LD registry or alter page schemas. The current `staging` branch does not contain the central `src/schemas/json-ld` registry files expected by the legacy #219 tests. Registry architecture/generation therefore remains a separate dependency and is not recreated inside this test-only branch.

## Initial TypeScript CI finding and correction

The first standalone `npx tsc --noEmit` run happened before Next.js generated `next-env.d.ts`. That file supplies Next.js declarations for non-code imports such as images and stylesheets. The referenced SVG/PNG/JPG files were confirmed to exist in the `staging` tree; the initial TS2307 messages therefore did not establish missing product assets.

The workflow now runs `npx next typegen` before `npx tsc --noEmit`, following the Next.js 16 CI type-checking sequence. The first run also caught a duplicate route-inventory import introduced by the test change; that test-only defect was removed. The latest CI rerun must confirm both corrections.


## CI gates

The isolated workflow runs TypeScript, ESLint, unit/integration tests, coverage, production build, browser suites, SEO crawl, JSON-LD E2E, offline Schema.org validation, and Schema Beacon. Every required step must conclude successfully; skipped required steps fail the final gate.

The separate Lighthouse reusable workflow runs after the isolated job and preserves all reports even when its quality assertions fail. No threshold is lowered and no product failure is ignored.

**Do not treat this PR as complete until the latest head SHA has completed both the isolated suite and the post-schema Lighthouse job.**
