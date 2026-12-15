# Product-code findings backlog — post Issue #126

**Evidence baseline:** branch `fix/issue-126-schema-ci-clean-base`, latest reviewed commit `4d20214471240d42fd11bae6fb49abbdd9a2de39`  
**SEO / lint evidence:** [Isolated Test Suite #49500855856](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500855856)  
**Lighthouse evidence:** [Lighthouse Performance Tests #49500856159](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500856159)  
**Purpose:** record application defects and quality debt for separate product work. None of the following items is being fixed as part of Issue #126.

## Triage principles

- A failing automated check is evidence to inspect, not automatically a unique production bug.
- Repeated locale/device failures are grouped by shared route/component cause rather than counted as separate engineering tasks.
- Mock-fixture-only collisions are not classified as production defects.
- Do not suppress ESLint rules, lower Lighthouse thresholds, waive accessibility audits, or fabricate metadata to make CI green.
- Validate a representative route against the deployed environment before treating isolated-build findings as confirmed production incidence.

## Priority 0 — delivery boundary / release risk

### P0.1 Separate the Issue #126 test deliverable from product-source changes

**Evidence:** PR #219 currently changes 149 files (7,914 additions / 2,258 deletions), includes many application source files, JSON-LD registry/schema implementation and a separate nine-file lint remediation attempt. The PR targets `staging`, not the `dev` branch described by Issue #126, and GitHub currently reports it as not mergeable. Issue #126 itself is archived/closed with reason `not_planned`.

**Action:** create a clean, reviewable test/CI/documentation change set based on the confirmed integration branch. Move schema implementation and product remediation into their correct separate changes. Do not merge PR #219 as-is.

## Priority 1 — user-visible SEO and accessibility correctness

### P1.1 H1 structure is inconsistent across public routes

**Latest evidence:** the current crawl reports H1-count failures among 143 URLs with SEO findings. The earlier detailed route analysis identified repeated route patterns including education, whitepaper, calendar event, citizen subpages, rand-id, and versions pages. The latest route summary should be used for the precise current locale list.

**Impact:** some pages have no single primary heading or render multiple H1s. This harms document structure and can impair assistive-technology navigation.

**Action:** inspect the page template and shared components for each affected route pattern. Ensure one meaningful H1 per page, with lower-level headings nested appropriately. Keep route-specific titles out of shared shells if they duplicate page content.

### P1.2 Open Graph tags are missing or duplicated

**Latest evidence:** Open Graph count failures are present in the current SEO crawl. Earlier route-level evidence identified missing `og:image` on calendar and enamad pages, missing `og:url`/`og:type`/`og:image` on citizen summary pages, and duplicated OG properties on selected locale/route combinations.

**Impact:** social previews may be incomplete or inconsistent; duplicate tags can cause crawlers/platforms to select ambiguous values.

**Action:** inspect metadata composition across root layout, locale layout and page-level `generateMetadata`. Ensure exactly one each of `og:title`, `og:description`, `og:url`, `og:type`, and `og:image`, with absolute canonical image/URL values where applicable. Do not solve this by adding generic placeholder images.

### P1.3 Duplicate canonical links

**Latest evidence:** the current crawl still reports canonical-count failures. Earlier detailed analysis found duplicated canonical links on selected locale/route combinations, with two canonical elements emitted where one is expected.

**Impact:** search engines receive ambiguous canonical signals.

**Action:** trace the duplicate through shared metadata inheritance and page-level metadata. Retain one canonical source per rendered document; verify locale path and query/hash behavior on both static and dynamic pages.

### P1.4 Accessibility: keyboard access to scrollable regions

**Latest evidence:** the current axe scan reports 20 violations across 329 pages. Earlier grouping identified `scrollable-region-focusable` on citizen profile and whitepaper layouts (14 locale/page findings).

**Impact:** keyboard-only users may not be able to focus and operate scrollable content regions.

**Action:** identify the affected `.lg\\:overflow-y-auto` container(s), add appropriate keyboard focusability and accessible labeling where needed, and verify keyboard scrolling. Avoid adding tab stops indiscriminately to every nested container.

### P1.5 Accessibility: links distinguished only by color

**Latest evidence:** `link-in-text-block` remains in the crawl and Lighthouse reports. Lighthouse found the violation on `/fa/education/category/general/basics/1` and `/en/education/category/general/basics/1` on both mobile and desktop profiles.

**Impact:** users with color-vision deficiencies may not distinguish inline links from surrounding text.

**Action:** use a persistent non-color cue (for example underline) and verify contrast/focus styling. Keep the link semantic and keyboard accessible.

### P1.6 Lighthouse performance below the agreed threshold

**Latest evidence:** 120/120 reports were collected. The run logged 50 Performance category failures against the 0.95 threshold. The job also logged slow LCP/TBT/CLS examples; FCP, LCP, TBT and CLS are currently warning-only metric assertions, while category scores are blocking.

**Impact:** the performance gate is materially below target across a broad set of route/device combinations, not just one isolated URL.

**Action:** use the per-page Lighthouse artifact to group the 50 failing reports by route archetype, locale and device. Prioritize shared bottlenecks (large images, blocking JS, hydration/client work, fonts, map/video payloads) only after inspecting the corresponding report opportunities/diagnostics. Re-run the exact same 120-audit matrix after each product fix. Do not lower the 95 threshold to mask the baseline.

## Priority 2 — metadata uniqueness and remaining Lighthouse category failures

### P2.1 Distinguish Articles and News category metadata

**Evidence:** the crawler reports repeated localized title/description values between `/articles/categories` and `/news/categories`, and between their `/general` category pages. Earlier detailed analysis observed these collisions across all seven locales.

**Impact:** semantically distinct page families are represented with indistinguishable search snippets.

**Action:** review translation keys and page metadata separately for Articles versus News. Ensure category-specific values remain accurate and localized; do not generate arbitrary suffixes solely to force uniqueness.

### P2.2 Lighthouse Best Practices and SEO category failures

**Latest evidence:** the 120-audit Lighthouse run recorded one Best Practices category failure and one SEO category failure. It also reported the missing document title on `/fa/calendar` mobile in the strict Accessibility validator.

**Action:** inspect the exact JSON report(s) in the Lighthouse artifact and resolve the underlying audit IDs at the shared component/page level. Do not infer the specific root cause from the category score alone.

### P2.3 Duplicate canonical/title/description and OG issues need production confirmation

Some locale/route clusters may be caused by overlapping metadata providers or shared page templates. Confirm the same HTML output on a deployed build before estimating the number of production incidents. The CI findings remain valid and must stay visible.

## Priority 3 — source-code maintainability and lint debt

### P3.1 React error-boundary diagnostics

**Latest evidence:** 716 `react-hooks/error-boundaries` errors across 32 files.

**Interpretation:** these are not 716 unique runtime defects. The rule reports JSX descendants inside try/catch constructs; try/catch does not catch errors thrown later during React rendering.

**Action:** deduplicate by enclosing try/catch construct. Use React Error Boundaries for render-time failures and keep try/catch for synchronous operations that can actually throw within the block.

### P3.2 Explicit `any` type debt

**Latest evidence:** 605 `@typescript-eslint/no-explicit-any` errors across 208 files.

**Impact:** weakens static type guarantees and makes API/schema contract changes harder to validate.

**Action:** prioritize boundary types (API responses, JSON-LD payloads, route params, auth/session data), then replace broad `any` with narrow types or `unknown` plus validation. Do not treat 605 findings as 605 runtime bugs.

### P3.3 State/effect and render-stability diagnostics

**Latest evidence:** 53 `set-state-in-effect`, 10 `immutability`, 6 `static-components`, 5 `purity`, and 4 `refs` errors.

**Action:** review each diagnostic in context. Prioritize cases that cause render loops, stale state, unstable component identity or mutation of shared values. A diagnostic alone is not proof of a user-facing defect.

### P3.4 Remaining warnings and smaller correctness rules

**Latest evidence:** 59 unused-variable warnings, 30 exhaustive-deps warnings, four parser/unknown warnings, one `no-img-element` warning, plus smaller correctness diagnostics such as `prefer-const`, `jsx-key`, wrapper-object types, ban-ts-comment and display-name.

**Action:** group by component and fix as part of a separately scoped code-quality effort. Avoid broad rule suppression.

### P3.5 Review the nine-file lint-remediation attempt before retaining it

The current branch has product-source edits in:
- `src/app/[lang]/admin/AdminArticles.tsx`
- `src/app/[lang]/citizens/page.tsx`
- `src/app/[lang]/news/admin/AdminNews.tsx`
- `src/components/card/AuthorCard.tsx`
- `src/components/card/NewsCard.tsx`
- `src/components/features/ArticleCategoriesList.tsx`
- `src/components/features/CategoriesList.tsx`
- `src/components/features/NewsGallery.tsx`
- `src/hooks/use-server-dark-mode.ts`

The latest lint output no longer lists `react-hooks/rules-of-hooks`, but these edits are not part of Issue #126 acceptance. Review the admin authorization guard and component state behavior before retaining them in a dedicated lint-remediation PR. Do not assume lint success alone proves behavior correctness.

## Excluded / not a confirmed production defect

### Citizen fixture description collision

The duplicate description `پروفایل آزمایشی حسین قدیری برای بررسی مسیرهای شهروندی.` is supplied by the local citizen test fixture in `scripts/mock-api-server.mjs` and reused by the citizen profile/referral test routes. It is a fixture collision, not proof that production pages share that description.

**Action:** if needed, make the two test fixture descriptions semantically distinct while retaining the uniqueness assertion. Do not create a production defect ticket from this fixture alone.

## Evidence and artifacts

- [Current SEO / lint / schema / browser test run #49493171938](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49493171938)
- [ESLint findings artifact](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49493171938/artifacts/16859290298)
- [Current Lighthouse run #49493171860](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49493171860)
- [120 Lighthouse reports artifact](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49493171860/artifacts/16857979338)

**Scope statement:** this backlog records findings only. It does not authorize or perform product-code remediation under Issue #126.


## Latest evidence update — run #49500855856 / Lighthouse #49500856159

This update supersedes run #49493171938 and Lighthouse #49493171860 wherever earlier counts conflict.

### Current source and SEO findings

- ESLint: **1,415 errors / 94 warnings / 253 source files**, zero fatal parser/configuration errors. Largest groups remain 716 react-hooks/error-boundaries, 605 no-explicit-any, 53 set-state-in-effect, 10 immutability, 8 prefer-const, 6 static-components, 5 purity and 4 refs.
- SEO crawl: **329/329 HTTP 200**, 187 SEO-clean pages, 142 pages with findings, **235 SEO issue rows**. Current groups: 91 H1, 79 OG, 9 duplicate canonical, 28 duplicate titles, 28 duplicate descriptions.
- The 14 citizen/referral duplicate-description rows remain fixture-induced. The other repeated title/description findings are Articles/News category collisions and need product review.
- Axe: 20 violations (14 scrollable-region-focusable, 6 link-in-text-block).
- No title/description maximum-length failures were recorded. Current checks enforce Title ≤70 and Description ≤160 only; no minimum is applied.
- Schema browser validation: 210 locale/route combinations passed. Offline Schema.org: 367 payloads, zero errors/warnings. Schema Beacon: 367 pages with data, zero Critical/High/Medium findings and 57 Low recommendations.
- npm ci printed 8 dependency vulnerability advisories (1 low, 5 moderate, 1 high, 1 critical). Package-level attribution still requires a separate audit; passing application security tests does not clear this dependency finding.

### Current Lighthouse findings — separate workflow

- 120/120 reports collected.
- Performance: 51 reports below 0.95; average 0.897, minimum 0.62.
- Best Practices: 3 reports below 1.00. Two contain external S3 image HTTP 504 responses; one contains a React $RS parentNode streaming exception.
- Accessibility: four reports at 0.96 for link-in-text-block (fa/en education detail, mobile/desktop); strict gate reports eight category/audit failures.
- SEO: 120/120 reports score 1.00.
- Worst examples include the fa homepage on mobile (Performance 0.62; LCP 5.8 s; Speed Index 17.6 s) and sample-news pages with LCP 14.8–15.5 s.
- Do not lower thresholds or waive audits. Investigate S3 availability and the streaming exception separately from stable product defects.

### Current PR status and scope

PR #219 is still open against staging, has **149 changed files; additions/deletions vary as documentation is updated** and is not mergeable. It combines test/CI/docs with product schema implementation, Lighthouse files and the nine-file lint remediation. Issue #126 is archived/closed as not_planned. Do not merge this PR as the Issue #126 test-only deliverable.

### Requirement clarification

The original Issue #126 wording specifies FCP and TTI below 300 ms. The separate Lighthouse workflow currently uses FCP ≤1,800 ms as a warning and has no TTI assertion; LCP/TBT/CLS are also warnings. The agreed decision to keep Lighthouse in its own workflow is reflected in the architecture, but literal compliance with the original 300 ms FCP/TTI requirement is not established. Obtain explicit scope-owner acceptance or revise the criterion; do not claim it is met.

**Latest evidence:** [Isolated Test Suite #49500855856](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500855856), [Lighthouse #49500856159](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500856159), [ESLint artifact](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500855856/artifacts/16860439586), [Lighthouse reports](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500856159/artifacts/16863890510).

## Quality-gate criterion added — FCP / TTI strictly under 300 ms

The separate Lighthouse gate now blocks when FCP or TTI is 300 ms or greater on any expected route/device report. Missing TTI data is also a failure. This criterion is an acceptance threshold only; it is not evidence that the current application passes. TTI is a legacy Lighthouse metric removed from the visible report/scoring in Lighthouse 10, so the raw `interactive` audit must be confirmed in the next run. If it is not emitted by the installed version, the gate will fail transparently and the metric source must be resolved rather than waived.
