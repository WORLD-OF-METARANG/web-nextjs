# Issue #126 — Test implementation and findings status

**Repository:** `WORLD-OF-METARANG/web-nextjs`  
**Branch:** `fix/issue-126-schema-ci-clean-base`  
**Commit tested:** `f9db069ca75ab9dc0f3118eed7386a9f6de6651e`  
**Isolated Test Suite run:** [49297661020](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49297661020)  
**Run date:** 2026-12-14  
**Scope:** Test infrastructure, validation, CI reporting, and documentation only. Product defects listed below are findings for a later remediation task; they are not authorized for implementation in this work.

## 1. Executive status

The Isolated Test Suite is **not yet passing**. The latest run completed with a failed SEO crawl and a failing final gate. The other reported suites completed successfully, including schema validation and Schema Beacon.

The crawl executed all 47 configured route patterns (15 static and 32 dynamic) for seven active locales, producing 329 locale/route page checks. All 329 pages returned a renderable page and were processed by the schema and accessibility checks. However, all 329 page records were marked failed overall because each page had one or more SEO metadata findings. This is not equivalent to 329 broken pages.

The crawl report also had a page-accounting defect: duplicate metadata was emitted as one aggregated failure with a comma-separated route field, after per-page outcomes had already been assigned. That could undercount affected pages and leave duplicate-only pages marked as passed. The test-only change now emits one failure per affected URL, updates the matching page result, and derives the fully-passed list after uniqueness checks. The new accounting must be verified by the next CI artifact.

### Latest run summary

| Area | Result |
| --- | ---: |
| Unit tests | 318 passed, 0 failed |
| Integration tests | 220 passed, 0 failed |
| MSW coverage report | Generated |
| Production build | Passed |
| Core E2E | Passed |
| UI tests | Passed |
| Contact form tests | Passed |
| Security tests | Passed |
| SEO crawl | Failed — 2,494 recorded findings |
| JSON-LD browser validation | 329 pages processed; 609 JSON-LD scripts extracted |
| Offline Schema.org validation | 367 distinct payloads validated; 0 errors, 0 warnings |
| Schema Beacon | 367 generated inputs; 0 critical, 0 high, 57 low findings |
| Accessibility scan | 329 pages scanned; 20 violations |

Schema Beacon's 367 inputs are generated structured-data payload documents, not 367 distinct crawled URLs. Likewise, the 367 offline validation payloads must not be conflated with the 329 page crawl count.

## 2. SEO findings from the crawl artifact

The 2,494 SEO findings break down as follows:

| Finding category | Count | Initial classification |
| --- | ---: | --- |
| Missing hreflang alternates | 2,275 | Likely product metadata output; verify raw HTML and route mapping |
| H1 count is not exactly one | 91 | Product content/heading structure |
| Open Graph tag count/content failures | 72 | Product metadata output |
| Canonical count is not exactly one | 8 | Product metadata output |
| Duplicate titles | 14 | Product metadata/content uniqueness |
| Duplicate descriptions | 14 | Product metadata/content uniqueness |
| **Total** | **2,474** | |

### 2.1 Hreflang

The crawl expected each page to expose an alternate for each active locale. Missing-alternate assertions were recorded at these rates:

| Alternate locale | Pages missing it |
| --- | ---: |
| ar | 327 |
| zh | 327 |
| ja | 327 |
| ru | 327 |
| tr | 327 |
| en | 320 |
| fa | 320 |
| **Total** | **2,275** |

This is a repeated cross-route pattern, not 2,275 independent root causes. The test should retain the evidence, and a separate product task should investigate the shared alternate/canonical metadata generation. Before classifying every case as a product defect, compare the raw server HTML for representative static and dynamic routes and confirm that the active-locale list is the intended hreflang set.

### 2.2 H1

91 findings correspond to 13 route patterns across seven locales. The observed assertion was two H1 elements, rather than zero, for these patterns:

- `/education`
- `/rand-id/hm`
- `/whitepaper`
- `/calendar/1`
- `/citizens/hm-2000001/buildings`
- `/citizens/hm-2000001/referral`
- `/citizens/hm-2000001/summary`
- `/citizens/hm-2000001/wallet`
- `/education/category/general`
- `/education/category/general/basics`
- `/education/category/general/basics/1`
- `/versions`
- `/versions/1.0`

These are findings for later product remediation. The test should continue reporting the route and locale.

### 2.3 Open Graph

| Assertion | Count |
| --- | ---: |
| Missing/incorrect `og:image` count | 28 |
| Missing/incorrect `og:url` count | 14 |
| Missing/incorrect `og:type` count | 14 |
| Missing/incorrect `og:title` count | 8 |
| Missing/incorrect `og:description` count | 8 |
| **Total** | **72** |

### 2.4 Canonical

Eight locale/route combinations rendered two canonical links where the test expects exactly one. The affected route examples include article category, citizen buildings/summary, news category, locale home, articles, citizens, and calendar event pages. The full route and locale evidence remains in the uploaded `static-crawl-summary.json` artifact for run 49297661020.

### 2.5 Duplicate metadata

The crawl found 14 duplicate-title findings and 14 duplicate-description findings across locales. Repeated examples include:

- Article category and news category pages sharing category titles/descriptions.
- Citizen profile and referral pages sharing the same fixture-backed profile description.

Some duplicate values may be caused by intentionally shared test fixtures, especially the citizen description. This must be distinguished from duplicate metadata on real production records before creating a product defect ticket.

## 3. Accessibility findings

The browser audit scanned all 329 pages and reported 20 violations:

| axe rule | Count | Example affected route |
| --- | ---: | --- |
| `scrollable-region-focusable` | 14 | `/whitepaper`, `/citizens/hm-2000001` |
| `link-in-text-block` | 6 | `/education/category/general/basics/1` |

The findings repeat across locales. The affected selectors and axe failure summaries are retained in the crawl artifact. They are not to be fixed in this Issue #126 test-only scope.

## 4. Translation and environment reliability

The latest artifact reports seven active locales: `ar, zh, en, ja, fa, ru, tr`. All seven production translation dictionary URLs returned valid JSON in the crawl's dictionary preflight, but the build log also recorded intermittent timeouts against the external translation API and a locale dictionary URL.

A test-only snapshot path has now been added: `scripts/prepare-ci-translations.mjs` fetches the active locale metadata and dictionaries once, validates the exact locale matrix against `SCHEMA_EXPECTED_ACTIVE_LOCALES`, rejects missing/invalid dictionaries and English-identical non-English dictionaries, and exports local mock settings to subsequent CI steps. The mock server can serve those snapshot files and metadata; with the snapshot directory configured, it refuses to fall back to English. The SEO build and Playwright crawl now use the local mock URLs rather than repeatedly contacting the production Admin API.

The first CI run after this change must verify the snapshot preparation, local SSR translation fetches, and all seven locale crawls. The isolated workflow now continues independent suites after an earlier test failure where their prerequisites succeeded, so one failing suite does not suppress unrelated diagnostics; the final gate still fails on any required failure or skip. The summary reports JSON-LD validation and Schema Beacon separately so a skipped Beacon check cannot be hidden by a successful schema E2E result. Coverage artifact verification, translation preparation, mock startup, browser installation, and the dedicated SEO build are also independently visible and gated. If the single snapshot operation cannot reach the Admin API, the job should fail early with a clear environment-preparation error; it must not silently reduce the locale matrix or substitute English.

## 5. Confirmed test/CI implementation gaps

1. **TypeScript type-check:** added as `npm run typecheck` and a required isolated-workflow step. Its first CI result is pending; do not mark it passing until the workflow reports success.
3. **Lint:** replaced the obsolete `next lint` command with the ESLint CLI, added the official Next.js flat Core Web Vitals + TypeScript config, and made lint a required isolated-workflow step. Its first CI result is pending; existing product findings must be documented, not auto-fixed.
4. **Issue reference in crawl diagnostics:** two diagnostic messages incorrectly referred to Issue #125. These are corrected in the associated test-only change so future failure messages identify Issue #126.
5. **Route coverage statement:** the test inventory is 47 route patterns, not 60+ patterns. It produces 329 locale/route URLs for seven locales. Documentation must state both numbers and not claim 60+ distinct route patterns.
6. **Language source consistency:** the SEO crawl discovers production active locales, while schema/mock configuration has a separately pinned locale list. A deterministic consistency check is needed; do not silently drop newly active locales.
7. **Final gate:** the inspected workflow explicitly requires the available test/build steps to succeed, including SEO, Schema, and Schema Beacon. Keep the gate strict; do not convert failures to success or treat skipped required suites as passing.
8. **Pull request target:** the current PR #219 targets `staging`, while Issue #126 describes the pipeline running on `dev`. Confirm the intended integration target before merge; do not retarget or merge without explicit repository workflow confirmation.

## 6. Issue #126 acceptance-criteria tracking

| Issue requirement | Current evidence | Status |
| --- | --- | --- |
| GitHub Actions workflow | Isolated workflow exists and runs multiple suites | Partial |
| PR-triggered TypeScript type-check | Dedicated `tsc --noEmit` script and required workflow step added; first CI result pending | Implemented; validation pending |
| PR-triggered lint | ESLint CLI, Next.js flat config, required workflow step, and vendor/config-specific scope rules added; first run exposed product-code findings | Implemented; product findings documented and re-validation pending |
| Test build | Production build passes | Implemented; keep regression gate |
| Crawl 60+ static/dynamic pages | 47 route patterns × 7 active locales = 329 URLs | Implemented for current inventory; confirm route inventory completeness |
| Title presence/uniqueness/length | Presence, uniqueness and max 70 checks exist; no minimum gate by explicit project decision | Partial; verify all report outputs |
| Description presence/uniqueness/length | Presence, uniqueness and max 160 checks exist; no minimum gate by explicit project decision | Partial; verify all report outputs |
| Canonical, headings, Open Graph | Checks exist and findings are reported | Implemented as checks; product findings remain documented |
| JSON-LD parsing and required-field validation | Browser and registry validation run; offline Schema.org checks pass | Implemented; final requirement mapping still needed |
| Lighthouse Performance/Accessibility/Best Practices/SEO gates | Separate workflow exists, but this work is intentionally paused pending user approval | Not signed off |
| FCP/TTI requirement | Issue mentions under 300 ms; TTI is not a current Lighthouse metric | Needs documented metric interpretation and approval |
| Detailed failure reporting | Crawl summary and Playwright artifacts are generated | Partial; consolidate findings into durable issue report |
| Final acceptance and merge | Issue is archived/closed as `not_planned`; PR #219 remains open against `staging` | Administrative resolution required |

## 7. Next work sequence

The remaining work should be performed in this order, without changing application/product source:

1. Finish the durable crawl findings report and verify that the artifact can be traced to the exact run and commit.
2. Improve the SEO report so each finding is grouped by rule, route pattern, locale, and likely shared cause; preserve raw evidence and do not weaken assertions.
3. Establish deterministic seven-locale translation fixtures or an explicit, separately reported external dependency contract. Do not use English fallback as proof of locale correctness.
4. Add a dedicated TypeScript type-check step and verify it on the branch.
5. Establish the repository's supported ESLint configuration/command, run it, and document pre-existing findings rather than modifying product code.
6. Reconcile API-active locales, mock locales, and schema expected locales with a fail-fast consistency test.
7. Re-run the entire Isolated Test Suite and verify all mandatory gate outcomes.
8. Complete a line-by-line Issue #126 acceptance review and resolve PR/Issue target/state.
9. Resume Lighthouse only after explicit user approval.

## 8. Scope guard

This work may modify tests, test fixtures, scripts used exclusively for validation, CI workflows, and test documentation. It must not modify application components, route behavior, SEO metadata generation, API/business logic, or styling to clear findings. Product findings must remain visible and be documented for separate remediation work.
