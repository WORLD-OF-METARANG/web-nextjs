# GEMINI.md — Canonical AI Agent & Gemini CLI Context (`WORLD-OF-METARANG/web-nextjs`)

> **Audit Baseline:** `AUDIT-v2026.12.19-R3` · **Baseline SHA:** `2131b66eb100ab13ec20d700cb9f4d6a18d58bd3` (`origin/main`)  
> **4D Taxonomy:** `REPO-012` · `frontend-engineering` · `Web-Portal-SSR-SPA` · `Tier-1-Mission-Critical` · Readiness `85%`

## 1. Repository Role, Stack & Cross-Repo Topology
- **Repository:** `WORLD-OF-METARANG/web-nextjs` (`metarang-web-nextjs@16.4.3-app`, `AGPL-3.0-only`)
- **Primary Stack:** Next.js 16.4.3 (App Router, Webpack, Standalone), React 19.2.8, TypeScript 5.9.3, Tailwind CSS 4.3.3, MUI v6, MapLibre GL 6.4.1, Three.js 0.185, Vitest 4.1.12, Playwright 1.56.1
- **Footprint:** `871` tracked files, `67,774` non-test code LOC, `707` exported symbols, `179` automated test cases (20 Vitest unit/integration suites (158 cases) + 5 Playwright E2E/SEO/a11y specs (21 cases)).
- **Key Entrypoints:** `next.config.js`, `src/middleware.ts`, `src/app/[lang]/layout.tsx`, `src/app/[lang]/page.tsx`, `src/app/[lang]/api/webhook/route.ts`, `src/app/api/webhook/route.ts`, `src/app/api/dev/webhook-inspector/route.ts`, `src/app/[lang]/api/model/route.ts`, `src/app/[lang]/api/citizen/[id]/route.ts`, `src/app/[lang]/api/firstpage-video/[filename]/route.ts`
- **Atomic-Lock Peers:** `shared-sdk`, `i18n-engine`, `ui-ux`, `core-microservices`, `admin-panel`, `sso-web`, `ci-actions`
- **Mapped Bale Working Group:** `5243326621` (`repo:web-nextjs`)

## 2. Active Security, Architecture & CI Guardrails (Do Not Regress)
- **`SEC-WN-01` (CRITICAL) — `src/app/api/dev/webhook-inspector/route.ts:7-30 & src/lib/webhook-inspector/auth.ts:5-28`:** Unauthenticated dev webhook inspector API: `GET` and `DELETE /api/dev/webhook-inspector` only verify `WEBHOOK_INSPECTOR_ENABLED === 'true'` and NEVER invoke `isWebhookInspectorAdmin(request)` from `src/lib/webhook-inspector/auth.ts`, contradicting `.env.example` and exposing up to 150 captured webhook payloads/headers to any anonymous caller whenever enabled.
- **`SEC-WN-02` (HIGH) — `next.config.js:83-140,172-192`:** Zero HTTP security headers configured (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`); `/lang/:path*` sets wildcard `Access-Control-Allow-Origin: *`; `images.remotePatterns` permits plaintext `http://` hosts (`api.metarang.com`, `admin.metarang.com`, `rgb.irpsc.com`, `localhost`).
- **`SEC-WN-03` (HIGH) — `src/app/[lang]/api/webhook/route.ts:12-17,53 & src/app/api/webhook/route.ts:12-17,53`:** Duplicate webhook handlers compare plaintext `x-webhook-secret` with non-constant-time `!==`, log raw payloads with `console.log`, and leave `CACHE_INVALIDATION_HMAC_SECRET` / `INTERNAL_SERVICE_KEY` (declared in `.env.example`) unimplemented with zero HMAC-SHA256 verification.
- **`SEC-WN-04` (HIGH) — `src/components/features/categories/DashboardHeaderModule.tsx:18,31; SectionTimer.tsx:183; versionContent.tsx:12; versionList.tsx:491; Accordion.tsx:42; EducationCategoriesCard.tsx:156; RondCard.tsx:135,172,186`:** 20+ `dangerouslySetInnerHTML` sinks render backend/CMS HTML directly without `sanitizeHtml()` (only `ModalCard.tsx`, `ProfileAbout.tsx`, and `detailsReadMore.tsx` sanitize), creating stored XSS exposure if upstream CMS/API content is compromised.
- **`SEC-WN-05` (MEDIUM) — `.github/workflows/metarang-core.yml:35-56; src/app/[lang]/layout.tsx:113-149; .env.example`:** `ai-spec-gate` declares `needs: [governance]` instead of `[governance, security-gate]` (risking Gemini 429 collisions); `dir={langData.direction}` sits on `<main>` instead of `<html>`; `MOCK_ACTIVE_LANGUAGES` covers 5/7 locales (`tr,ja` missing); `@world-of-metarang/shared-sdk` has 0 adoption.

## 3. Mandatory Verification & Issue-First Governance Workflow
- **No Direct Main Commits:** Every change requires an approved `WORLD-OF-METARANG/task-hub` `Task-UID`, DCO sign-off (`git commit -s`), valid `Citizen-ID` (`HM-\d{4,10}`), and `Closes WORLD-OF-METARANG/web-nextjs#<issue>` in the 4-section bilingual PR template.
- **Mandatory Local Verification Commands:**
  ```bash
  npm run typecheck
  npm run lint
  npm run test:unit
  npm run build
  ```
- **Zero-Override Invariants:** Enforce strict `LF` line endings, 40-char Commit SHA pinning for third-party GitHub Actions, sequential AI queueing (`ai-spec-gate.needs: [governance, security-gate]`), zero hardcoded secrets/tokens, and zero inline scanner bypass directives.
- **7-Language Parity & Task Handoff:** Keep root `README.md` synchronized with `docs/i18n/README.{fa,ar,ru,zh,tr,ja}.md` (`dir="rtl"` for `fa`/`ar`, `dir="ltr"` for others) and record every deliverable in bilingual `docs/tasks/<TASK-UID>/README.md`.

## 4. Autonomous Gemini CLI & Edge MCP Tooling
- Inspect `code-graph/snapshots/repos/web-nextjs.symbols.json` and query `get_repo_evidence_pack("web-nextjs")` on `audit-engine/mcp/polyrepo-stdio-server.mjs` or `dev_get_repo_topology_impact` on `ai-mcp-server` (`/mcp/dev`) before changing any route contract, auth/SSO flow, or `shared-sdk` integration.

---

<!-- METARANG-GOV-GRAPH:START -->
## Live Governance Graph & Agent Preflight (`v2.3.0`)
- **Preflight CLI:** `python3 ../task-hub/scripts/metarang_preflight.py --repos web-nextjs --format markdown --live-leases`
- **Edge MCP Tool:** `metarang_get_live_governance_context({ "repos": ["web-nextjs"] })`
- **Living Constitution:** [`governance-constitution.json`](https://github.com/WORLD-OF-METARANG/executive-specs/blob/main/constitution/governance-constitution.json) (`v2.3.0` · `AE-MOD-01`, `AE-HC-02`, `GOV-STAGE-11`, `GOV-RCA-12`)
- **GOV-STAGE-11 Branch Rule:** Runtime bugfix PRs MUST target `staging` first (`TH-05`), verify Dokploy Stage + Grafana `k6` (`AUD-05`), then promote `staging -> main`.
- **Upstream Providers:** `ci-actions`, `core-microservices`, `faqhub-api`, `map-api`, `multiverse-foundation`, `shared-sdk`, `sso-core` · **Downstream `LOCKSTEP` Consumers:** `core-microservices`, `world-3d-server`
- **Cataloged `ALG-*` Guards (`CG-ALGO-01`):** `ALG-SEC-01` ([registry](https://github.com/WORLD-OF-METARANG/core-algorithms/blob/main/catalog/algorithms-registry.json))
- **Local Verification Commands:** `npm run typecheck` && `npm run lint`
- **Master Google Sheet (10 Live Commenter Tabs):** [Discussions_Queue](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1003#gid=1003) · [Repo_Registry](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=0#gid=0) · [Issues_Queue](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1002#gid=1002) · [Dashboard_Summary](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1001#gid=1001) · [Repo_Readmes_Master](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=656180027#gid=656180027) · [Org_Audit_Snapshots](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1005#gid=1005) · [Contributors_Master](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=483767247#gid=483767247) · [Forensic_Bugs_Tracker](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=491700838#gid=491700838) · [Historical_Tasks_Catalog](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=25717900#gid=25717900) · [Core_Algorithms_Registry](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1804485187#gid=1804485187)
<!-- METARANG-GOV-GRAPH:END -->
