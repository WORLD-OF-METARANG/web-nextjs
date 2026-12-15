# Issue #126 — CI validation findings

**Run:** [GitHub Actions #49376106322](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49376106322)  
**Tested commit:** `d59ebebd4472a1660a55a1912dad3e89a7f59d1a`  
**Branch:** `fix/issue-126-schema-ci-clean-base`  
**Report date:** 2026-12-15  
**Scope:** test/CI evidence and documentation only. No application/product source was modified. Lighthouse is intentionally excluded from this report.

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
