# Issue #126 — CI validation findings

**Run:** [GitHub Actions #49376106322](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49376106322)  
**Tested commit:** `d59ebebd4472a1660a55a1912dad3e89a7f59d1a`  
**Branch:** `fix/issue-126-schema-ci-clean-base`  
**Report date:** 2026-12-15  
**Scope of baseline run:** test/CI evidence and documentation. The baseline lint artifact below was collected before the separate Lint follow-up. Subsequent commits on this branch also contain nine application-source files changed during the initial `rules-of-hooks` remediation; those changes are tracked separately and must not be silently treated as part of the test-infrastructure-only Issue #126 handoff. Lighthouse is intentionally excluded from this report.

## 1. Executive result

The run is **not green**. Unit, integration, TypeScript, browser E2E, UI, contact-form, security, Schema.org and Schema Beacon checks completed successfully. ESLint and the SEO metadata crawl remain failing.

The crawl completed all **329/329 locale URLs** (47 route patterns × 7 active locales: `ar, zh, en, ja, fa, ru, tr`). All pages returned HTTP 200; no page-crawl or Schema validation failures were recorded. Hreflang generated zero failures and is not an acceptance gate for this issue.

| Crawl stage | Attempted URLs | Passed URLs | Failed URLs | Finding rows |
|---|---:|---:|---:|---:|
| Page crawl | 329 | 329 | 0 | 0 |
| SEO metadata | 329 | 184 | 145 | 266 |
| Accessibility (axe) | 329 | 309 | 20 | 20 |
| Schema validation | 329 | 329 | 0 | 0 |

The 266 SEO finding rows are not 266 distinct defects. Some findings repeat across locales, and duplicate-metadata checks intentionally create one row for each of the two affected URLs.

## 2. SEO findings — route and locale analysis

### 2.1 H1 count — 91 finding rows, 13 route patterns

The same 13 route patterns fail in all seven locales. This repeatability points to shared page/component output rather than a locale-specific transient failure.

**Expected exactly one H1; observed zero:**
- `/calendar/1`
- `/citizens/hm-2000001/buildings`
- `/citizens/hm-2000001/referral`
- `/citizens/hm-2000001/summary`
- `/citizens/hm-2000001/wallet`
- `/versions`
- `/versions/1.0`

**Expected exactly one H1; observed two:**
- `/education`
- `/rand-id/hm`
- `/whitepaper`
- `/education/category/general`
- `/education/category/general/basics`

**Expected exactly one H1; observed three:**
- `/education/category/general/basics/1`

Each pattern above fails in `ar, zh, en, ja, fa, ru, tr`: 13 × 7 = 91 rows. The assertion inspects the rendered page DOM after the main content and title have settled. It is not a title-generation or translation timeout.

**Classification:** observed HTML output in the isolated build; high-confidence application/page-structure finding. The route-level fix belongs to a separate product task, not this test-only issue.

### 2.2 Open Graph — 105 finding rows

The failure reasons include both missing tags (observed count 0) and duplicated tags (observed count 2). The check expects exactly one each of `og:title`, `og:description`, `og:url`, `og:type`, and `og:image`.

**Missing `og:image` (14 rows):**
- `/calendar` in all seven locales.
- `/enamad` in all seven locales.

**Missing three tags on citizen summary (21 rows):**
- `/citizens/hm-2000001/summary` in all seven locales: `og:url`, `og:type`, and `og:image` each have observed count 0.

**All five OG properties duplicated (70 rows):**
Each of the following locale/route combinations emits two copies of all five required properties:
- `ja`: `/`, `/articles/categories`, `/citizens`, `/education/category/general`, `/versions`
- `ru`: `/articles`, `/education/category`, `/news/categories`
- `tr`: `/education/category`, `/news/categories`, `/rand-id/hm`, `/articles/categories/general`, `/versions`
- `en`: `/education/category/general`

That is 14 locale/route combinations × 5 duplicate properties = 70 rows. The HTML has two matching meta elements; this is not a false positive caused by a missing selector.

**Classification:** missing and duplicate tags are directly observed in server-rendered HTML in the test build. The concentration in selected locale/route pairs suggests metadata composition or layout/page metadata overlap. Confirm on deployed production URLs before claiming the exact production incidence, but these are valid CI findings and should not be suppressed.

### 2.3 Canonical — 14 finding rows, all duplicates

Every reported canonical count failure expected one link and observed **two**. No canonical-count failure in this run reported zero.

Affected locale/route combinations:
- `en`: `/education/category/general`
- `ja`: `/`, `/articles/categories`, `/citizens`, `/education/category/general`, `/versions`
- `ru`: `/articles`, `/education/category`, `/news/categories`
- `tr`: `/education/category`, `/news/categories`, `/rand-id/hm`, `/articles/categories/general`, `/versions`

**Classification:** duplicate canonical elements are directly observed in the HTML. The locale/route clustering is consistent with overlapping metadata sources; retain as a real test finding.

### 2.4 Duplicate titles and descriptions — 56 rows, 28 duplicate-value groups

The duplicate check is scoped per locale, normalizes whitespace and case, and records both URLs involved. There are four repeated-value groups per locale (28 groups total; two affected URLs per group = 56 rows).

For each of the seven locales:
1. `/articles/categories` and `/news/categories` have the same localized title.
2. `/articles/categories/general` and `/news/categories/general` have the same localized title.
3. `/articles/categories` and `/news/categories` have the same localized meta description.
4. `/citizens/hm-2000001` and `/citizens/hm-2000001/referral` have the same meta description.

**Fixture-induced group confirmed:** the citizen description is the literal Persian test fixture text `پروفایل آزمایشی حسین قدیری برای بررسی مسیرهای شهروندی.`, supplied by `citizenFixture.customs.about` in `scripts/mock-api-server.mjs`. It is reused by the isolated citizen profile data. This collision is therefore test-data-dependent and cannot establish that production citizen and referral pages have identical descriptions. Do not count these 14 rows as confirmed production defects. The appropriate follow-up is to give the two fixture routes semantically distinct descriptions or make duplicate checking aware of intentionally shared fixture data, while retaining the uniqueness check for real distinct pages.

**Still actionable / requires product review:** the localized title and description collisions between Articles and News category pages are present in the rendered output and originate from the active translation snapshot / page metadata behavior rather than the citizen fixture above. They may be intentional generic translations, but the two page families are distinct; review whether their metadata should distinguish Articles from News. Keep these findings visible until confirmed.

### 2.5 Accessibility findings — 20 rows (outside the SEO metadata total)

The axe scan ran on all 329 URLs. Findings are:
- 14 `scrollable-region-focusable`: on `/citizens/hm-2000001` and `/whitepaper`, in the locale coverage shown by the report.
- 6 `link-in-text-block`: on `/education/category/general/basics/1`, one per locale except `ja`.

These are side findings and should not be misreported as SEO metadata defects. They are outside the core metadata acceptance criteria unless the issue owner explicitly includes accessibility in the gate.

### 2.6 Hreflang and crawl integrity

- Hreflang failures: **0**. Hreflang assertions were removed from the mandatory SEO crawl as agreed because Issue #126 does not specify them.
- Page crawl: 329/329 HTTP 200; no failed page-crawl rows.
- Schema validation stage: 329/329 passed; zero schema-stage failures.
- External API requests blocked: zero.
- All seven active locales were crawled; no locale was silently skipped.

## 3. ESLint findings — exact artifact analysis

Artifact: [ESLint findings report](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49376106322/artifacts/16806008937)

The JSON artifact contains 474 lint result entries; **257 source files contain findings**. Every file with findings is under `src/`; no test, script, workflow or documentation file appears in the findings set.

- Errors: **1,442**
- Warnings: **92**
- Fatal parser/configuration errors: **0**

### Findings by rule

| Rule | Errors | Warnings | Files |
|---|---:|---:|---:|
| `react-hooks/error-boundaries` | 716 | 0 | 32 |
| `@typescript-eslint/no-explicit-any` | 606 | 0 | 209 |
| `react-hooks/set-state-in-effect` | 53 | 0 | 39 |
| `react-hooks/rules-of-hooks` | 26 | 0 | 8 |
| `react-hooks/immutability` | 10 | 0 | 8 |
| `prefer-const` | 8 | 0 | 3 |
| `react-hooks/static-components` | 6 | 0 | 4 |
| `react-hooks/purity` | 5 | 0 | 3 |
| `react-hooks/refs` | 4 | 0 | 3 |
| `@typescript-eslint/no-wrapper-object-types` | 3 | 0 | 3 |
| `react/jsx-key` | 2 | 0 | 2 |
| `react-hooks/use-memo` | 1 | 0 | 1 |
| `@typescript-eslint/ban-ts-comment` | 1 | 0 | 1 |
| `react/display-name` | 1 | 0 | 1 |
| `@typescript-eslint/no-unused-vars` | 0 | 57 | 45 |
| `react-hooks/exhaustive-deps` | 0 | 30 | 24 |
| `parser/unknown` | 0 | 4 | 4 |
| `@next/next/no-img-element` | 0 | 1 | 1 |

### Interpretation and prioritization

1. **React Hooks correctness — P1:** 26 `rules-of-hooks` findings in eight files report conditional Hook calls. These deserve first review because violating Hook ordering can cause runtime behavior errors.
2. **State synchronization / render stability — P1/P2:** 53 `set-state-in-effect`, 10 immutability, 5 purity, 4 refs and 6 static-components diagnostics identify patterns that may cause cascading renders, stale values, unstable rendering, or incorrect component identity. Review each location; a lint diagnostic is not by itself proof of a production incident.
3. **Type safety — P2:** 606 explicit `any` diagnostics across 209 files reduce compile-time guarantees. They are code-quality/type-safety debt, not 606 demonstrated runtime failures.
4. **Error-boundary rule — P2, requires deduplication by source construct:** 716 diagnostics across 32 files are largely JSX descendants reported under try/catch blocks. They are not 716 independent defects. The rule warns that try/catch does not catch errors thrown later during React rendering; review the enclosing constructs and decide whether an Error Boundary or a narrower try/catch is appropriate.
5. **Warnings — P2/P3:** 57 unused-variable, 30 exhaustive-deps, four parser/unknown and one img-element warnings. They remain visible and are not converted to errors or suppressed.

### Highest-count files

| Source file | Errors | Warnings |
|---|---:|---:|
| `src/app/[lang]/news/categories/[category]/[slug]/page.tsx` | 97 | 1 |
| `src/app/[lang]/news/page.tsx` | 94 | 0 |
| `src/app/[lang]/page.tsx` | 77 | 0 |
| `src/app/[lang]/about/page.tsx` | 43 | 0 |
| `src/app/[lang]/whitepaper/page.tsx` | 39 | 0 |
| `src/components/features/comments/utils/helper.tsx` | 35 | 0 |
| `src/app/[lang]/contact/page.tsx` | 33 | 0 |
| `src/app/[lang]/articles/categories/[category]/[slug]/page.tsx` | 27 | 0 |
| `src/app/[lang]/layout.tsx` | 25 | 0 |
| `src/app/[lang]/news/categories/[category]/page.tsx` | 24 | 0 |

The full artifact preserves all 1,534 diagnostic messages with rule IDs, paths, lines and columns. Do not disable rules, add broad ignores, or edit product files to make this gate green within Issue #126.

## 4. Other CI results

Successful in Run #49376106322:
- Unit tests
- Integration tests
- TypeScript type-check
- Untagged E2E
- Dedicated UI tests
- Contact-form tests
- Security tests
- Schema E2E / Schema.org validation
- Schema Beacon

Schema report summary: 367 payloads validated, zero Schema.org errors/warnings; Schema Beacon processed 367 pages with structured data, zero Critical/High findings and 57 Low findings. These are automated/offline checks, not Google's official Rich Results Test.

**Lighthouse is not assessed here** by explicit scope decision.

## 5. Acceptance and handoff assessment

**Not ready to claim all acceptance checks passed:** ESLint and SEO metadata checks are red. The test/CI work can be handed over with these findings explicitly documented, but it must not be described as a green CI or as proof that all production SEO metadata is correct.

For an honest handoff:
- Preserve the current red findings and artifacts.
- Treat the citizen duplicate-description collision as fixture-dependent, not a confirmed production defect.
- Keep the repeated Article/News metadata, H1, canonical and OG findings visible for the separate product-fix task.
- Keep ESLint findings as a documented product-code baseline; no lint rule was disabled.
- Do not include Lighthouse in this issue handoff until separately authorized.
- Validate representative public production URLs before asserting that isolated-build findings have the same incidence in production.

## 6. Evidence links

- [Workflow run #49376106322](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49376106322)
- [Playwright crawl and schema artifact](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49376106322/artifacts/16805884033)
- [ESLint JSON and Markdown artifact](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49376106322/artifacts/16806008937)
- [Coverage artifact](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49376106322/artifacts/16806103958)

---
**Change boundary:** this document records evidence from the CI run. It does not change application code, SEO implementation, lint rules, or Lighthouse configuration.


## 7. Test-infrastructure audit — separating CI defects from application findings

### Evidence that the test environment is functioning

The completed run #49376106322 and the in-progress rerun #49489261613 provide the following infrastructure evidence:

| Infrastructure / test stage | Evidence | Assessment |
|---|---|---|
| Runner setup, checkout, Node setup | Completed successfully in the rerun | No setup or checkout failure observed |
| Dependency installation | Completed successfully in the rerun | No package-install failure observed |
| Isolated environment from `.env.example` | Completed successfully in the rerun | Required test environment preparation succeeded |
| Unit and integration execution | Both completed successfully in the rerun | Test runner executed suites successfully |
| MSW coverage generation and scoped coverage verification | Completed successfully in the rerun | Coverage tooling and scoped mock-handler verification executed |
| Translation snapshot and API mock startup | Completed successfully in the rerun | Snapshot/mock infrastructure started successfully |
| Production build in mock environment | Completed successfully in the rerun | The app can be built with the isolated test dependencies |
| TypeScript type-check | Completed successfully in the rerun | No TypeScript gate failure |
| Playwright Chromium installation and executable resolution | Completed successfully in the rerun | Browser dependency setup succeeded |
| Full crawl and Schema checks | 329/329 crawl and schema URLs passed in run #49376106322; Schema.org and Schema Beacon checks also passed | No crawl transport, locale omission, or schema-validator infrastructure failure in that run |

The rerun #49489261613 is still executing at the time of this report update. Its Unit, Integration, MSW coverage, translation/API mock, build, type-check and Chromium setup steps have completed successfully. The untagged E2E step is still running; later UI, contact, security and SEO steps have not yet completed. Therefore, the rerun is supporting evidence, not yet a completed end-to-end confirmation.

### Classification of the observed failures

**Application/product-code findings (not test-infrastructure failures):**
- ESLint produced 1,442 errors and 92 warnings in the prior artifact. All 257 files containing diagnostics are under `src/`; no test, script, workflow or documentation file appears in that finding set. The artifact has zero fatal parser/configuration errors. This is evidence of lint findings in application source, not a broken ESLint installation or missing configuration.
- The SEO crawl reached and inspected all 329 locale URLs. H1 counts, canonical elements, Open Graph tags, and repeated title/description values are assertions against actual rendered output. The failures are content/markup/metadata observations from the application build, not crawl setup failures.
- The repeated Article/News category metadata, H1, canonical and OG findings are retained as application findings for a separate remediation task. Their exact production incidence must still be confirmed against deployed production URLs.

**Test-data finding (not proof of a production defect):**
- The duplicate citizen/referral description is sourced from a shared mock fixture. It is a fixture-data collision. Keep it separately classified and do not present it to the client as a confirmed production metadata defect.

**No demonstrated infrastructure failure in the reviewed runs:**
- No dependency installation, environment preparation, mock startup, build, TypeScript, browser installation, crawl transport, or schema-validation setup failure is present in the completed evidence.
- This is a bounded conclusion about the reviewed CI runs, not a claim that infrastructure can never fail. If the remaining E2E/SEO stages in run #49489261613 fail with a runner, timeout, browser, network, or artifact-upload error, classify that failure separately rather than attributing it to product code.

### Client-facing conclusion

The reviewed failures are attributable to application-source lint diagnostics and rendered application output, plus one known mock-fixture collision. The available evidence does **not** show a broken test runner or CI environment. Do not describe the overall workflow as green: ESLint and SEO metadata checks are failing, and run #49489261613 is not complete yet.

The test infrastructure should be considered validated for the stages that have completed. The remaining E2E and SEO stages must finish successfully before closing the infrastructure-verification step.

## 8. Separate remediation backlog after Issue #126

The following items should be retained as a traceable backlog so they are not lost after handoff:

| Priority | Work item | Evidence / scope |
|---|---|---|
| P1 | Review conditional React Hook usage | 26 `react-hooks/rules-of-hooks` diagnostics in 8 source files |
| P1 | Review state/effect and render-stability diagnostics | 53 `set-state-in-effect`, plus immutability, purity, refs and static-component findings |
| P1 | Fix missing/duplicate H1 output | 13 route patterns across 7 locales |
| P1 | Fix missing/duplicate Open Graph metadata | Missing OG fields and duplicate five-property groups described in §2.2 |
| P1 | Remove duplicate canonical output | 14 locale/route findings described in §2.3 |
| P2 | Differentiate Article and News category metadata | Repeated localized title/description values described in §2.4 |
| P2 | Review remaining ESLint source debt | 606 explicit `any`, 716 error-boundaries diagnostics and remaining errors/warnings; deduplicate by source construct before estimating work |
| P2 | Correct or explicitly account for shared citizen mock description | Fixture-only collision; do not treat as confirmed production defect |
| P2 | Review accessibility findings if included in a separate acceptance scope | 20 axe findings described in §2.5 |

No item in this backlog is being fixed by this documentation update. Product-code changes remain outside the Issue #126 test-only boundary.

### Handoff gate

Before declaring the test-infrastructure verification complete:
1. Wait for run #49489261613 to finish.
2. Confirm untagged E2E, dedicated UI/contact/security tests, SEO crawl, Schema browser validation, Schema Beacon and artifact uploads complete without infrastructure errors.
3. If SEO assertions fail, preserve their page-level findings as product output failures; if the runner itself fails, investigate that separately.
4. Keep Lighthouse excluded, as previously agreed.

---
**Scope reaffirmation:** this report update changes documentation only. It does not modify application source, tests, workflows, lint configuration, SEO behavior, or Lighthouse.


## 9. Lint follow-up after the baseline artifact

The 1,442-error / 92-warning ESLint artifact in §3 is the baseline from run #49376106322, commit `d59ebebd4472a1660a55a1912dad3e89a7f59d1a`. A separate Lint follow-up was then started on this branch. The current branch HEAD is `f2a514d4bb2c70b591b88e3407ee281b43c6a57b`.

### Initial `rules-of-hooks` remediation

Nine product-source files were changed:

| File | Recorded change |
|---|---|
| `src/app/[lang]/admin/AdminArticles.tsx` | Keep access guard in wrapper and move Hook-using content into a child component |
| `src/app/[lang]/news/admin/AdminNews.tsx` | Same wrapper/content separation for access guard |
| `src/app/[lang]/citizens/page.tsx` | Rename async server helper import and await its result |
| `src/hooks/use-server-dark-mode.ts` | Rename async helper from `useServerDarkMode` to `getServerDarkMode`; type the default theme parameter |
| `src/components/card/AuthorCard.tsx` | Move `useState` before the author early-return |
| `src/components/card/NewsCard.tsx` | Move `useState` before the invalid-href early-return |
| `src/components/features/ArticleCategoriesList.tsx` | Move image fallback state out of the `map` callback to component-level keyed state |
| `src/components/features/CategoriesList.tsx` | Same component-level keyed image fallback state |
| `src/components/features/NewsGallery.tsx` | Move empty-gallery early-return after Hook declarations |

These edits are an initial remediation attempt, not yet a verified lint pass. The Isolated Test Suite run #49492286903 for this HEAD is queued/pending and has no jobs published yet. Therefore, no post-fix lint count, build result, or behavioral-regression result is available in this report. Do not claim the 26 Hook findings are resolved until a completed run confirms it.

### Scope separation for handoff

The nine source-file edits above belong to the separate Lint remediation work. Issue #126's test-infrastructure deliverable should be reviewed independently from these product-source edits. Before merging/handing off, split the product-source remediation into its own change set or otherwise ensure the Issue #126 PR does not unintentionally include unrelated application changes. Do not merge the current PR merely because the test infrastructure is documented.

## 10. Repository / Issue / PR handoff blockers (checked 2026-12-15)

- Issue #126 is currently **closed** with state reason `not_planned` and labels `documentation`, `legacy:archived`.
- PR #219 is open, but its base branch is `staging`, not `dev`.
- PR #219 head points to this branch. The comparison against `staging` reports **220 commits ahead and 2,095 commits behind**. This is a highly diverged comparison, not a clean, reviewable Issue #126-only change set.
- The PR diff contains a mixture of test/CI/docs, Lighthouse assets/configuration (which remain outside this review), schema implementation, and many product-source changes. It must be audited and narrowed before approval. The presence of Lighthouse-related files in the PR diff does not authorize evaluating Lighthouse results.
- The latest Isolated Test Suite run for current HEAD, #49492286903, is queued/pending with zero jobs returned at the time of this update. The previous run #49490000778 was still in progress at the last recorded check. Neither is evidence of a completed green validation for current HEAD.

### Delivery decision

**Do not mark Issue #126 accepted or merge PR #219 yet.** The evidence report is detailed, but acceptance is blocked by:
1. Current-head CI has not completed.
2. The latest lint remediation has not been validated.
3. Issue #126 is archived/closed as `not_planned`; the intended acceptance/closure path must be confirmed with the issue owner.
4. PR #219 targets `staging` and is substantially diverged from it; the PR diff is not limited to the requested test-infrastructure work.
5. The separate product-code Lint changes need their own review/change boundary.

Lighthouse remains explicitly excluded from the technical acceptance assessment in this report.


## 11. Latest current-head CI evidence — 2026-12-15

This section supersedes earlier pending-run statements in §§7–10 where they refer to runs before the current completed CI attempt.

**Tested branch:** `fix/issue-126-schema-ci-clean-base`  
**Tested commit:** `4c07ed28c8f99838385321378ac42230716cf93d`  
**Isolated Test Suite:** [Run #49493171938](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49493171938)  
**Lighthouse Performance Tests:** [Run #49493171860](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49493171860)

### 11.1 Isolated Test Suite

**Completed — failed final gate**

| Stage | Result |
|---|---|
| Dependency installation / isolated environment | Passed |
| Unit tests | Passed |
| Integration tests | Passed |
| MSW coverage generation and verification | Passed |
| Translation snapshot preparation / mock startup | Passed |
| Production build | Passed |
| TypeScript type-check | Passed |
| Untagged E2E | Passed |
| Dedicated UI tests | Passed |
| Contact-form tests | Passed |
| Security tests | Passed |
| JSON-LD / Google browser validation | Passed |
| Offline Schema.org validation | Passed — 367 payloads, 0 errors, 0 warnings; vocabulary 30.0 |
| Schema Beacon | Passed |
| ESLint | Failed — existing application-source diagnostics |
| SEO metadata crawl | Failed — rendered-page findings |
| Final required-suite gate | Failed, as expected when required lint/SEO steps fail |

The crawl itself completed all **329/329 URLs**: 47 route patterns (15 static + 32 dynamic) across seven locales (`ar, zh, en, ja, fa, ru, tr`). All pages returned HTTP 200. It recorded **186 SEO-clean pages and 143 pages with one or more SEO findings (242 issue rows)**. The separate accessibility scan completed 329/329 pages and reported **20 violations** (309 pages passed that stage, 20 failed). Schema validation passed on **329/329 pages**, with **609 JSON-LD script blocks** extracted.

These are not infrastructure failures: the build, type-check, browser execution, crawl, report generation and artifact uploads completed. The failing SEO/lint gates are reporting application output and source-code diagnostics. Do not mark the entire workflow green, and do not weaken the assertions to hide these findings.

### 11.2 Current ESLint result

The current run reports **1,415 errors and 94 warnings across 253 source files**, with zero fatal parser/configuration errors. Largest rule groups:

| Rule | Errors | Warnings | Files |
|---|---:|---:|---:|
| `react-hooks/error-boundaries` | 716 | 0 | 32 |
| `@typescript-eslint/no-explicit-any` | 605 | 0 | 208 |
| `react-hooks/set-state-in-effect` | 53 | 0 | 39 |
| `react-hooks/immutability` | 10 | 0 | 8 |
| `prefer-const` | 8 | 0 | 3 |
| `react-hooks/static-components` | 6 | 0 | 4 |
| `react-hooks/purity` | 5 | 0 | 3 |
| `react-hooks/refs` | 4 | 0 | 3 |
| `@typescript-eslint/no-unused-vars` | 0 | 59 | 47 |
| `react-hooks/exhaustive-deps` | 0 | 30 | 24 |

The current report no longer lists `react-hooks/rules-of-hooks`; however, nine application-source files were changed in the separate lint-remediation attempt. This is not authorization to treat those product changes as Issue #126 work. Review them separately for behavior/security regressions and keep them out of a test-only handoff. The current report artifact is [eslint-findings-report](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49493171938/artifacts/16859290298).

### 11.3 Latest SEO and accessibility findings

The latest crawl summary is **242 SEO issue rows**, not the 266 rows from run #49376106322. The current per-route report is the source of truth for this run; do not carry the earlier issue-row total forward as if it were unchanged.

The repeated categories remain:
- H1 structure: some route patterns still render a count other than exactly one.
- Open Graph: missing or duplicate properties on affected routes.
- Canonical: duplicate canonical links on affected locale/route combinations.
- Duplicate localized titles/descriptions between distinct Articles and News category pages.
- A citizen-profile/referral description collision is fixture-backed and must not be presented as a confirmed production defect.

The 20 axe findings include `scrollable-region-focusable` and `link-in-text-block`. They are genuine rendered accessibility findings in the isolated build, but remain separate product remediation work.

### 11.4 Lighthouse is independently completed and failed its quality gates

**120/120 reports collected**

Run #49493171860 successfully built the isolated production app, installed Chromium, executed all **120 audits** (30 route archetypes × 2 locales × 2 device profiles), wrote the per-page summary and uploaded the report artifact. The job failed on quality assertions, not on build, runner setup, Chromium installation, audit collection or artifact upload.

Log-level assertion counts:
- **50 Performance category failures** against the configured minimum score of 0.95.
- **1 Best Practices category failure** against 1.00.
- **1 SEO category failure** against 1.00.
- The separate strict Accessibility validator checked all 120 reports and found **10 category/audit failures**. They include a missing document title on `/fa/calendar` (mobile) and `link-in-text-block` on `/education/category/general/basics/1` for fa/en on mobile and desktop.

The Lighthouse configuration currently treats FCP (1,800 ms), LCP (2,500 ms), TBT (200 ms) and CLS (0.1) as warnings, not blocking assertions. The category gates remain blocking. The raw report bundle is [lighthouse-ci-reports](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49493171860/artifacts/16857979338).

This is a product-quality baseline, not evidence that the Lighthouse test harness failed. Do not lower thresholds or waive automated accessibility audits just to obtain a green run. Fixes belong in separate product work.

### 11.5 Acceptance criteria clarification and current disposition

The Issue #126 body originally describes title/description length as a standard range with both short and long values failing. The explicit project decision for this delivery is narrower: **enforce maximum lengths only** — Title ≤ 70 characters and Description ≤ 160 characters; do not add minimum-length failures. The current crawler contains maximum-only assertions. Hreflang is excluded from the gate because it is not part of the accepted scope.

The 47 route patterns × 7 active locales produce 329 crawled URLs, satisfying the 60+ URL coverage target. The schema-specific browser pass and offline vocabulary validation are green. However, the overall isolated workflow is not green because the product-source lint and SEO checks fail. This must be stated honestly in the handoff: the test infrastructure is executing and exposing findings, but the live acceptance gate is not currently passing.

### 11.6 Repository handoff blockers remain

- Issue #126 is archived/closed with state reason `not_planned`; it is not an active open issue to close as completed.
- PR #219 is open against `staging`, not `dev`, and its current diff is **148 files** (7,659 additions / 2,258 deletions). It is not a test-only change set and GitHub reports it as not mergeable.
- The PR contains extensive application-source/schema changes and the separate nine-file lint remediation. Do not merge it as-is or claim Issue #126 is ready for approval.
- The current CI evidence does not authorize changing product code under the Issue #126 scope.

**Decision:** test execution and diagnostic reporting are substantially implemented and validated. Final delivery/merge is still blocked by product findings, PR scope contamination/divergence, and the archived Issue/incorrect PR base. The next safe step is to isolate the test/CI/documentation changes from product-source changes and confirm the intended target branch before opening a clean reviewable PR.


## 12. Superseding verification — latest commit and completed workflows

This section supersedes the earlier run-specific totals in §11. The earlier run remains historical evidence; use the following results as the latest baseline.

**Branch:** fix/issue-126-schema-ci-clean-base  
**Commit tested:** 4d20214471240d42fd11bae6fb49abbdd9a2de39  
**Isolated Test Suite:** [Run #49500855856](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500855856)  
**Lighthouse:** [Run #49500856159](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500856159)

### 12.1 Infrastructure and test execution

The Isolated Test Suite completed. These stages passed:
- Dependency installation, environment preparation, translation snapshot and local API mock startup.
- Unit tests: **318 passed, 0 failed**.
- Integration tests: **220 passed, 0 failed**.
- MSW coverage generation and scoped coverage verification.
- Production build and TypeScript type-check.
- Untagged E2E, dedicated UI, contact-form and security tests.
- SEO application build, browser/schema validation and Schema Beacon execution.
- Summary and all expected report-artifact uploads.

The final workflow failed because **ESLint and the SEO crawl returned application findings**. The report-generation and artifact-upload steps completed successfully. No runner setup, dependency installation, build, browser installation, crawl transport, or schema-validator initialization failure was observed.

npm ci also printed an npm audit summary of **8 dependency vulnerabilities (1 low, 5 moderate, 1 high, 1 critical)**. The security test suite passing is not equivalent to a clean dependency audit. No package-level attribution is included in this run's summary; create a separate dependency-audit follow-up rather than guessing which packages are affected.

### 12.2 Latest SEO crawl

| Stage | Attempted | Passed | Failed | Finding rows |
|---|---:|---:|---:|---:|
| Page crawl | 329 | 329 | 0 | 0 |
| SEO metadata | 329 | 187 | 142 | 235 |
| Accessibility (axe) | 329 | 309 | 20 | 20 |
| Schema validation | 329 | 329 | 0 | 0 |

Coverage: **47 route patterns (15 static + 32 dynamic) × 7 active locales** (ar, zh, en, ja, fa, ru, tr) = 329 URLs. Every URL returned HTTP 200. The crawler extracted **609 JSON-LD script blocks** and validated schema on all 329 pages.

The 235 SEO rows group as follows:
- **H1:** 91 rows across 13 route patterns, repeated in all seven locales. Five patterns render two H1s (/education, /rand-id/hm, /whitepaper, /education/category/general, /education/category/general/basics); seven patterns render no H1 (/calendar/1, four citizen subpages, /versions, /versions/1.0); /education/category/general/basics/1 renders three.
- **Open Graph:** 79 rows: 35 missing tags and 44 duplicated tags. This is a different distribution from the previous run; use the current artifact, not the older 105-row breakdown.
- **Canonical:** 9 duplicate-canonical rows. The affected locale/route pairs are ar:/calendar/1, ar:/citizens/hm-2000001/buildings, ar:/citizens/hm-2000001/wallet, zh:/education/category, en:/citizens/hm-2000001/referral, en:/education/category/general/basics/1, ja:/news/categories/general/sample-news, ru:/education, and ru:/enamad.
- **Duplicate titles:** 28 rows, representing Articles/News category collisions across the seven locales.
- **Duplicate descriptions:** 28 rows. Fourteen are the shared citizen/referral mock-fixture description and must not be reported as a confirmed production defect; the other fourteen are Articles/News category collisions.

No title-maximum or description-maximum failures were reported in this run. The current source assertions enforce **Title ≤ 70 characters** and **Description ≤ 160 characters**, with no minimum-length assertion. Hreflang is not a gate under the agreed scope.

The 20 axe findings group into 14 scrollable-region-focusable findings (citizen profile and whitepaper layouts) and 6 link-in-text-block findings (education video detail route). They are accessibility/product findings, not page-crawl or Schema infrastructure failures.

### 12.3 Latest ESLint artifact

The current ESLint run reports **1,415 errors and 94 warnings across 253 source files**, with **zero fatal parser/configuration errors**. Largest groups:
- react-hooks/error-boundaries: 716 errors / 32 files.
- @typescript-eslint/no-explicit-any: 605 / 208 files.
- react-hooks/set-state-in-effect: 53 / 39 files.
- react-hooks/immutability: 10 / 8 files.
- prefer-const: 8 / 3 files.
- react-hooks/static-components: 6 / 4 files.
- react-hooks/purity: 5 / 3 files.
- react-hooks/refs: 4 / 3 files.
- Warnings: 59 no-unused-vars, 30 exhaustive-deps, 4 parser/unknown and 1 no-img-element.

The current output has no react-hooks/rules-of-hooks findings, but the nine application-source edits made during the separate lint-remediation attempt still require independent behavior/security review. The 716 error-boundaries messages are not 716 unique defects; deduplicate by enclosing try/catch construct. Do not treat explicit-any findings as demonstrated runtime failures.

Artifact: [eslint-findings-report](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500855856/artifacts/16860439586).

### 12.4 JSON-LD, Schema.org and Google-feature preflight

- Browser schema validation passed **210 locale/route combinations** (30 indexable patterns × 7 locales).
- Offline Schema.org baseline validation passed **367 payloads**, with 0 errors and 0 warnings, vocabulary version 30.0.
- Schema Beacon processed **367 pages with structured data**: 0 critical, 0 high, 0 medium and **57 low** recommendations.
- Low recommendations concern optional fields on VideoObject, Organization, LocalBusiness, Article/NewsArticle and ProfilePage. They are recommendations, not blocking schema errors.
- The report explicitly marks official external Google Rich Results Test validation as pending. Do not claim that CI ran Google's official Rich Results Test or proved live production eligibility.

### 12.5 Separate Lighthouse baseline

Lighthouse completed **120/120 reports** (30 indexable archetypes × 2 locales, fa/en × mobile/desktop). Build, Chromium setup, report collection, summary generation and artifact upload all passed; quality assertions failed.

| Category | Latest result |
|---|---:|
| Performance | 51/120 below the 0.95 threshold; average score 0.897; minimum 0.62 |
| Best Practices | 3/120 below 1.00 |
| Accessibility | 4/120 reports at 0.96; strict validator records 8 failures when category and audit failures are counted separately |
| SEO | 120/120 at 1.00 |

Performance examples include /fa mobile at 0.62 (LCP 5.8 s, Speed Index 17.6 s) and the sample-news routes with LCP around 14.8–15.5 s. Repeated diagnostics include unused JavaScript, main-thread work, forced reflow, legacy JavaScript, JS boot-up and layout shifts. These are diagnostic occurrences, not counts of unique defects.

The three Best Practices failures are not all established product defects: two are external S3 image requests returning HTTP 504 (buildings-dark.png and the About image); the third is a React streaming $RS parentNode exception on the English homepage. Investigate external asset availability and the streaming exception separately.

The four Accessibility report failures are link-in-text-block on /education/category/general/basics/1 for fa/en on mobile and desktop. No Accessibility audit is waived. SEO category assertions passed in all 120 Lighthouse reports.

Artifact: [lighthouse-ci-reports](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500856159/artifacts/16863890510).

### 12.6 Requirements alignment and remaining acceptance gap

- The accepted project decision is maximum-only metadata length validation: Title ≤ 70 and Description ≤ 160. The implementation matches that decision; it does not enforce minimum lengths.
- Hreflang remains excluded from the agreed gate.
- The 329-page crawl exceeds the 60+ URL target and includes all active locales.
- Schema validation covers all crawled pages, with a separate 210-combination registry/browser test.
- Lighthouse is run in a separate workflow by the agreed scope split. However, the original Issue #126 text specifies FCP and TTI below 300 ms. The current configuration instead treats FCP ≤ 1,800 ms as a warning, has no TTI assertion, and also records LCP/TBT/CLS as warnings. Therefore, the original 300 ms FCP/TTI wording is **not implemented as a blocking acceptance gate**. This must be explicitly accepted as a scope/criteria change or resolved with the issue owner; do not silently claim literal compliance.
- The isolated suite and Lighthouse workflows are both red on the latest commit. The test infrastructure is functioning, but the overall quality gates are not green.

### 12.7 PR and delivery boundary

At the latest check, PR #219 remains open against staging, not dev, has **149 changed files; additions/deletions vary as documentation is updated**, and GitHub reports mergeable: false. It mixes test/CI/documentation with the JSON-LD product implementation, Lighthouse configuration/assets and nine-file lint remediation. It is not a clean Issue #126 test-only change set and should not be merged as-is.

Issue #126 is closed/archived with reason not_planned; it is not an active issue that can be declared completed by changing the PR alone.

**Disposition:** the test harness is substantially validated and its failures are actionable application/dependency/asset findings. Delivery remains blocked by red lint/SEO gates, separate Lighthouse failures, the unimplemented 300 ms FCP/TTI wording unless formally descoped, PR base/diff contamination, and the archived issue state. No product code was changed by this documentation addendum.

## Quality-gate update — FCP and TTI budgets

The separate Lighthouse quality gate now enforces the original timing budget across every route/device report:

- **FCP:** strictly below 300 ms, blocking assertion in Lighthouse CI.
- **TTI:** maximum 300 ms, blocking custom validation against the raw `interactive` audit value.
- A missing report, missing metric, or non-numeric metric is a failure; it is never counted as a pass.
- The metric validator checks all expected route/device pairs from the generated matrix. The GitHub Actions summary reports FCP and TTI pass/fail totals and per-page values.
- LCP, TBT and CLS remain warning-only budgets; this change does not alter their thresholds or the category score gates.

**Compatibility note:** Google removed TTI from the Lighthouse performance score and visible report in Lighthouse 10 because it was overly sensitive to outliers. The gate therefore reads the raw `interactive` audit value when available. If the installed Lighthouse version does not emit it, the strict requirement fails explicitly rather than silently skipping TTI. See [Google's TTI documentation](https://developer.chrome.com/docs/lighthouse/performance/interactive) and [Lighthouse 10 release notes](https://developer.chrome.com/blog/lighthouse-10-0).

**Important:** this is a strict acceptance threshold, not a claim that the current application meets it. The next 120-audit run must establish actual pass/fail results.
