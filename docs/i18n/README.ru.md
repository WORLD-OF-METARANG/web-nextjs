<!-- METARANG-7LANG-HEADER-START -->
<!-- METARANG-DOC-REV: 2026-12-20T20:32:07Z | 2ed45abd8898 -->
<div dir="ltr" lang="ru-RU" itemscope itemtype="https://schema.org/SoftwareSourceCode">
  <meta itemprop="name" content="WORLD-OF-METARANG / web-nextjs" />
  <meta itemprop="codeRepository" content="https://github.com/WORLD-OF-METARANG/web-nextjs" />
  <meta itemprop="programmingLanguage" content="TypeScript, TSX, Next.js 16 App Router, Tailwind CSS 4" />
  <meta itemprop="license" content="https://www.gnu.org/licenses/agpl-3.0" />
  <meta itemprop="version" content="AUDIT-v2026.12.19-R3" />
  <meta itemprop="inLanguage" content="ru-RU" />

![Audit Version](https://raw.githubusercontent.com/WORLD-OF-METARANG/audit-engine/main/badges/org-audit-version.svg) ![40-Repo Readiness](https://raw.githubusercontent.com/WORLD-OF-METARANG/audit-engine/main/badges/org-stability.svg) ![8 Operational Flows](https://raw.githubusercontent.com/WORLD-OF-METARANG/audit-engine/main/badges/org-operational-flows.svg)

**Официальные языки (7/7):** [English](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/README.md) · [فارسی](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.fa.md) · [العربية](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.ar.md) · [Русский](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.ru.md) · [简体中文](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.zh.md) · [Türkçe](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.tr.md) · [日本語](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.ja.md)

> **Архитектурная роль** (`frontend-engineering` · `REPO-012`): Публичный многоязычный SSR/ISR-портал (`metarang.com`) на Next.js 16.4.3 App Router: 31 локализованная страница, 8 API-маршрутов, 22 схемы JSON-LD (`@schemaorg-rs/wasm`), тёмная тема и 179 тестов Vitest/Playwright.
<!-- METARANG-7LANG-HEADER-END -->

# WORLD-OF-METARANG / `web-nextjs` (`REPO-012`)

Официальный **публичный многоязычный SSR/ISR-портал и SEO-витрина Google Rich Results** (`GNU AGPL-3.0-only`) домена `metarang.com` в 40-репозиторной экосистеме **Метавселенной Метаранг**. Построен на **Next.js 16.4.3** (`output: 'standalone'`), **React 19.2.8**, **TypeScript 5.9.3**, **Tailwind CSS 4.3.3**, **MapLibre GL 6.4.1** и **Three.js 0.185**; обслуживает профили граждан, уровни, новости, статьи, образовательную академию, календарь, whitepaper и 3D/видео-прокси (базовый коммит `2131b66eb100ab13ec20d700cb9f4d6a18d58bd3`).

---

## 1. Архитектурная роль и 4D-таксономия управления

| Измерение управления | Подтверждённое значение (Ground-Truth) | Источник доказательств |
| :--- | :--- | :--- |
| **ID и слаг репозитория** | `REPO-012` · `WORLD-OF-METARANG/web-nextjs` | `audit-engine/catalog/index-40-repos.json` |
| **Пакет и версия** | `metarang-web-nextjs (Next.js 16.4.3 / React 19.2.8)` (`AGPL-3.0-only`) | `package.json`, `LICENSE` |
| **Научная ветвь** | `frontend-engineering` (`stage5a-portals`, Wave `MR-README-02-WAVE2`) | `technical-analysis.json` (`2.3.0`) |
| **Плоскость исполнения** | `Web-Portal-SSR-SPA · nextjs-standalone-ssr-isr` | `next.config.*` / `nginx.conf` / `Dockerfile` |
| **Критичность и готовность** | Tier-1-Mission-Critical · **85%** (`AUDIT-v2026.12.19-R3`) | `FORENSIC_DOSSIER.md` |
| **Базовый SHA коммита** | `2131b66eb100ab13ec20d700cb9f4d6a18d58bd3` (`origin/main`) | `git rev-parse origin/main` |
| **Объём кодовой базы** | `871` tracked files · `67,774` non-test code LOC · `5,960` test LOC (`73,734` total) | Direct Git + AST scan |
| **Экспортируемые символы и тесты** | **`707`** exported symbols (`452` modules) · **`179`** tests (`20` Vitest = `158` cases + `5` Playwright E2E = `21` cases) | `code-graph/snapshots/repos/web-nextjs.symbols.json` |
| **Рабочая группа Bale** | `5243326621` (`repo:web-nextjs`) | `github-bale-router/kv-seed.json` |
| **Пиры атомарной блокировки** | `shared-sdk`, `i18n-engine`, `ui-ux`, `core-microservices`, `admin-panel`, `sso-web`, `ci-actions` | `repo-topology/topology/edges.json` |

---

## 2. Межрепозиторная архитектура и диаграммы потоков

### 2.1 Топология экосистемы и граф радиуса воздействия

```mermaid
flowchart LR
    subgraph Client["Global Citizens & Search Crawlers"]
        BR["Browser / Mobile / Googlebot"]
    end
    subgraph Portal["web-nextjs (REPO-012 · Next.js 16.4.3 App Router · Standalone)"]
        MW["src/middleware.ts
Locale Validation & HM-ID Lowercase 301"]
        LYT["src/app/[lang]/layout.tsx
Dark Mode · Fonts · Shell · Referral"]
        SSR["31 Localized SSR/ISR Pages
Citizens · Levels · News · Articles · Education · Calendar"]
        JSONLD["22 Schema.org JSON-LD Schemas
src/schemas/json-ld/registry.ts (@schemaorg-rs/wasm)"]
        API["8 Next.js API Route Handlers
/api/webhook · /api/model · /api/citizen/[id] · /api/sendEmail"]
    end
    subgraph Mesh["Upstream MetaRang Services"]
        CORE["core-microservices
api.metarang.com"]
        ADM["admin-panel
admin.metarang.com"]
        S3["Object Storage
s3.metarang.com"]
        SSO["sso-web / sso-core
accounts.irpsc.com"]
    end
    BR --> MW --> LYT --> SSR
    SSR --> JSONLD
    SSR --> CORE
    LYT --> ADM
    API --> CORE
    API --> S3
    SSR -. "Outbound Link (PKCE Target)" .-> SSO
```

### 2.2 Последовательность обработки запросов и аутентификации

```mermaid
sequenceDiagram
    autonumber
    participant Client as Browser / Crawler
    participant MW as src/middleware.ts
    participant Layout as [lang]/layout.tsx (RSC)
    participant Admin as admin.metarang.com
    participant Core as api.metarang.com
    participant Schema as JsonLdScript (@schemaorg-rs)

    Client->>MW: GET /fa/citizens/HM-2000001
    MW-->>Client: 301 Redirect -> /fa/citizens/hm-2000001
    Client->>Layout: GET /fa/citizens/hm-2000001
    Layout->>Admin: getLangArray() + getMainFile(langData)
    Admin-->>Layout: Active locale metadata & translation JSON
    Layout->>Core: getUserData("hm-2000001")
    Core-->>Layout: Citizen profile, properties & level data
    Layout->>Schema: Render Schema.org ProfilePage + Person JSON-LD
    Layout-->>Client: Dark-Mode SSR HTML + JSON-LD + Suspense Stream
```

---

## 3. Анатомия кодовой базы и ключевые экспортируемые символы

| Путь к модулю | Строки | Тип | Основные экспортируемые символы / роль |
| :--- | :---: | :--- | :--- |
| `next.config.js` | 202 | `config` | `redirects` (12 SEO 301 rules), `headers` (cache/CORS), `images.remotePatterns`, `webpack` GLB/SVG loaders, `withBundleAnalyzer` |
| `src/middleware.ts` | 30 | `middleware` | `middleware`, `config` — blocks malformed `/:lang/news` segments (`404`) and normalizes `HM-\d+` to lowercase (`301`) |
| `src/app/[lang]/layout.tsx` | 253 | `layout` | `LangLayout`, `dynamicParams` — Dark-Mode root `<html className='dark'>`, translation fetch, sidebar/footer shell |
| `src/schemas/json-ld/registry.ts` | 650 | `seo-schema` | 22 Schema.org JSON-LD builders + `@schemaorg-rs/wasm` validator (`google-rich-results.ts`, `JsonLdScript.tsx`) |
| `src/app/[lang]/api/webhook/route.ts` | 82 | `api-route` | `POST`, `runtime='nodejs'` — content invalidation webhook receiver + observation recording |
| `src/app/api/dev/webhook-inspector/route.ts` | 31 | `api-route` | `GET`, `DELETE` — dev webhook log inspector (flagged in `SEC-WN-01` to require `isWebhookInspectorAdmin`) |
| `src/app/[lang]/api/model/route.ts` | 130 | `api-route` | `GET` — allowlisted HTTPS proxy (`admin/api.metarang.com`) with retry & 3600s ISR cache for `.gltf`/`.bin` |
| `src/app/[lang]/api/firstpage-video/[filename]/route.ts` | 110 | `api-route` | `GET` — allowlisted S3 Range-request (`206`) video proxy (`mob2.mp4`, `metaverse-rang.mp4`) |
| `src/app/[lang]/api/citizen/[id]/route.ts` | 39 | `api-route` | `GET` — citizen lookup proxy via `getUserData(id)` |
| `src/app/[lang]/api/sendEmail/route.ts` | 180 | `api-route` | `POST` — contact form SMTP handler with 3s timing check & validation |
| `src/lib/webhook-inspector/auth.ts` | 28 | `security` | `isWebhookInspectorAdmin` — verifies `auth` cookie Bearer token against `/api/auth/me` & allowlisted `HM-*` IDs |
| `src/components/utils/sanitizeHtml.ts` | 80 | `security` | `sanitizeHtml` — HTML sanitizer used on `ModalCard` / `ProfileAbout` (roadmap `MR-WN-02` expands to all 20+ sinks) |
| `.github/workflows/metarang-core.yml` | 61 | `workflow` | `MetaRang Unified Governance & CI` (`ci-actions@v2` 4-gate caller) |
| `.github/workflows/nextjs-suites.yml` | 45 | `workflow` | `Next.js Quality, Isolated & Lighthouse Suites` (code-quality, isolated Vitest/Playwright, 120-audit Lighthouse) |

---

## 4. Матрица верификации контрактов, SDK и безопасности

| Свойство контракта / архитектуры | Проверенное состояние в коде | Связанный репозиторий / цель выравнивания |
| :--- | :--- | :--- |
| **Localized App Router Surface** | `31` pages under `src/app/[lang]/` + `8` API route handlers (`output: 'standalone'`) | `core-microservices` (`api.metarang.com`), `admin-panel` |
| **Schema.org Rich Results** | `22` JSON-LD schemas in `src/schemas/json-ld/` validated via `@schemaorg-rs/wasm` & `google-rich-results-inspection.yml` | `metarang-media` GEO / Google Rich Results |
| **7-Language i18n Alignment** | Runtime Admin API fetch + local `fa`/`en` fallback; `.env.example` lists `fa,en,ar,ru,zh` (`tr,ja` queued in `MR-WN-03`) | `i18n-engine` (`1,819` keys × `7` locales) |
| **Dark-Mode & RTL Direction** | `<html className='dark'>` default (`layout.tsx:114`); `dir={langData.direction}` on `<main>` (`layout.tsx:149`, move to `<html>` in `MR-WN-03`) | `ui-ux` Dark-Mode + RTL (`fa-IR`) baseline |
| **SSO / `shared-sdk` Adoption** | `0` `@world-of-metarang/shared-sdk` imports (`accounts.irpsc.com` static link at `items.tsx:944`; PKCE queued in `MR-WN-04`) | `shared-sdk`, `sso-web`, `sso-core` |
| **HTTP Security Headers & Auth** | `SEC-WN-01` (CRITICAL): `/api/dev/webhook-inspector` misses `isWebhookInspectorAdmin`; `SEC-WN-02`: no CSP/HSTS in `next.config.js`; `SEC-WN-04`: 20+ unsanitized HTML sinks | `MR-WN-01`, `MR-WN-02` in `task-hub` |

### 4.1 Канонический фрагмент интеграции и проверки

```ts
// Recommended alignment target (MR-WN-04): consuming @world-of-metarang/shared-sdk
import { isValidCitizenId } from "@world-of-metarang/shared-sdk/contracts";
import { SUPPORTED_LOCALES, isRtlLocale } from "@world-of-metarang/shared-sdk/i18n";

export function resolveCitizenRoute(lang: string, rawId: string) {
  const normalized = rawId.toUpperCase();
  if (!isValidCitizenId(normalized)) throw new Error("Invalid Citizen-ID");
  const dir = isRtlLocale(lang) ? "rtl" : "ltr";
  return { lang, dir, locales: SUPPORTED_LOCALES, path: `/${lang}/citizens/${normalized.toLowerCase()}` };
}
```

---

## 5. Точные команды установки, синхронизации, сборки и тестирования

```bash
# 1. Install dependencies (Node.js 22 LTS)
npm ci

# 2. Static typecheck & ESLint
npm run typecheck
npm run lint

# 3. Unit & integration tests (Vitest — 20 files, 158 cases)
npm run test:unit

# 4. Production build (Webpack standalone)
npm run build

# 5. Isolated Playwright E2E, SEO & Security suites
npm run test:e2e:core
npm run test:seo
npm run test:security
```

---

## 6. Матрица переменных окружения и конфигурации времени выполнения

| Переменная окружения | Область | Обязательна | Проверенное использование и граница безопасности |
| :--- | :--- | :---: | :--- |
| `NEXT_PUBLIC_API_BASE_URL` | `Client + Server` | `Yes` | Public Go `core-microservices` API base (`https://api.metarang.com` / `dev-api.metarang.com`). |
| `NEXT_PUBLIC_ADMIN_API_BASE_URL` | `Client + Server` | `Yes` | Admin translation metadata & CMS endpoint (`https://admin.metarang.com`). |
| `MOCK_ACTIVE_LANGUAGES` | `Server (Test/Dev)` | `No` | Comma-separated active locales for isolated mocks (expand to `fa,en,ar,ru,zh,tr,ja`). |
| `NEXT_PUBLIC_HERO_VIDEO_BASE` | `Client + Server` | `No` | Optional CDN URL for hero videos; empty uses `/[lang]/api/firstpage-video/[filename]`. |
| `WEBHOOK_SECRET` | `Server Only` | `Yes (Prod)` | Shared secret verified on `POST /api/webhook` & `POST /[lang]/api/webhook`. |
| `WEBHOOK_INSPECTOR_ENABLED` | `Server Only` | `No (`false`)` | MUST remain `false` in production until `SEC-WN-01` wires `isWebhookInspectorAdmin`. |
| `CACHE_INVALIDATION_HMAC_SECRET` | `Server Only` | `Planned` | Reserved HMAC-SHA256 secret for `MR-WN-01` constant-time webhook signing. |
| `INTERNAL_GO_SERVICE_URL` / `INTERNAL_SERVICE_KEY` | `Server Only` | `Optional` | Server-to-server Go microservice endpoint & key (never prefix with `NEXT_PUBLIC_`). |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `EMAIL_TO` | `Server Only` | `Contact Form` | Nodemailer SMTP credentials for `POST /[lang]/api/sendEmail`. |

---

## 7. Четыре обязательных шлюза `ci-actions@v2` (Zero-Override)

Все Pull Request в ветки `main` и `staging` проверяются через `.github/workflows/metarang-core.yml` и центральный движок `WORLD-OF-METARANG/ci-actions@v2`. Директивы обхода сканеров запрещены (`Zero-Override`), все коммиты требуют подписи DCO (`git commit -s`), а все файлы — строгих окончаний строк LF (`\n`).

| Шлюз | Переиспользуемый workflow (`ci-actions@v2`) | Обязательные проверки и инварианты |
| :--- | :--- | :--- |
| **1. Governance** | `reusable-pr-governance.yml@v2` | Заголовок Conventional Commit, подпись DCO `Signed-off-by`, валидные `Task-UID` и `Citizen-ID` (`HM-\d{4,10}`), связанный sub-issue и согласие с лицензией. |
| **2. Auto-CI** | `reusable-auto-ci.yml@v2` + Domain Gates | Автоматический lint, проверка типов (`tsc --noEmit`), модульные/E2E тесты и фреймворк-шлюзы качества. |
| **3. Security Gate** | `reusable-security-gate.yml@v2` | Поиск секретов Gitleaks, SAST Semgrep, сканирование зависимостей Trivy, закрепление 40-символьных SHA Actions и AI Redteam. |
| **4. AI Spec Gate** | `reusable-ai-spec-gate.yml@v2` | `gemini-spec-hard-gate`: проверка критериев приёмки, наличия `docs/tasks/<TASK-UID>/README.md` и 5 метрик KPI. |

---

## 8. Процесс Issue-First в `task-hub`, учёт XP и 5 хранилищ управления

1. Перед отправкой ветки найдите активный Wave Hub Issue в `WORLD-OF-METARANG/task-hub` (Эпик `#97` -> Волна 2 `#101` для `MR-README-02-WAVE2`) и привяжите дочерний issue репозитория через GitHub Sub-Issues API.
2. Подписывайте каждый коммит флагом `git commit -s` в формате Conventional Commits с указанием `(<TASK-UID>)`, поддерживайте полный паритет всех 7 языков README и фиксируйте результаты в двуязычном `docs/tasks/<TASK-UID>/README.md`.
3. Открывайте PR по строгому 4-секционному двуязычному шаблону (`Task-UID`, `Citizen-ID`, `Parent Hub Issue`, `Closes WORLD-OF-METARANG/<repo>#<num>` и отмеченные пункты DCO/лицензии) для зачисления в **Реестр баллов XP и международное Open-Source резюме**.

### Синхронизированные артефакты 5 хранилищ управления (`AUDIT-v2026.12.19-R3`)
- **Vault 1 (`audit-engine`):** `catalog/frontend-engineering/web-nextjs/FORENSIC_DOSSIER.md` & `technical-analysis.json` (`schema_version: 2.3.0`)
- **Vault 2 (`code-graph`):** `snapshots/repos/web-nextjs.symbols.json`
- **Vault 3 (`repo-topology`):** `topology/agents-guides/web-nextjs.GEMINI.md`
- **Vault 4 (`executive-specs`):** `architecture/dossiers/frontend-engineering/web-nextjs-charter.md`
- **Vault 5 (`metarang-media`):** `geo-dossiers/web-nextjs.md`

</div>

---

<!-- METARANG-GOV-GRAPH:START -->
## Живой граф управления, межрепозиторной топологии и Master Sheet

![GOV-STAGE-11](https://img.shields.io/badge/GOV--STAGE--11-staging_%E2%86%92_Dokploy_%2B_k6_%E2%86%92_main-0ea5e9)

- **Каноническая роль и слой:** `web-nextjs` · `frontend` / `frontend-engineering` (`ci_profile: node-nextjs`) — Next.js 16 & React 19 main citizen portal with Three.js 3D, MapLibre GIS & Web3 | پورتال اصلی شهروندی متارنگ با Next.js 16، نقشه سه‌بعدی و وب۳
- **Маршрут доставки GOV-STAGE-11:** `staging -> Dokploy Stage + Grafana k6 (AUD-05) -> main` (`dokploy_stage_enabled: true`)
- **Репозитории плоскости управления:** [`.github`](https://github.com/WORLD-OF-METARANG/.github) · [`task-hub`](https://github.com/WORLD-OF-METARANG/task-hub) · [`ci-actions`](https://github.com/WORLD-OF-METARANG/ci-actions) · [`executive-specs`](https://github.com/WORLD-OF-METARANG/executive-specs) · [`repo-topology`](https://github.com/WORLD-OF-METARANG/repo-topology) · [`code-graph`](https://github.com/WORLD-OF-METARANG/code-graph) · [`audit-engine`](https://github.com/WORLD-OF-METARANG/audit-engine) · [`ai-mcp-server`](https://github.com/WORLD-OF-METARANG/ai-mcp-server) · [`github-bale-router`](https://github.com/WORLD-OF-METARANG/github-bale-router) · [`core-algorithms`](https://github.com/WORLD-OF-METARANG/core-algorithms) · [Живая Конституция `v2.3.0`](https://github.com/WORLD-OF-METARANG/executive-specs/blob/main/constitution/governance-constitution.json)
- **Поставщики вверх по потоку (Upstream):** [`ci-actions`](https://github.com/WORLD-OF-METARANG/ci-actions) · [`core-microservices`](https://github.com/WORLD-OF-METARANG/core-microservices) · [`faqhub-api`](https://github.com/WORLD-OF-METARANG/faqhub-api) · [`map-api`](https://github.com/WORLD-OF-METARANG/map-api) · [`multiverse-foundation`](https://github.com/WORLD-OF-METARANG/multiverse-foundation) · [`shared-sdk`](https://github.com/WORLD-OF-METARANG/shared-sdk) · [`sso-core`](https://github.com/WORLD-OF-METARANG/sso-core)
- **Потребители вниз по потоку (`LOCKSTEP`):** [`core-microservices`](https://github.com/WORLD-OF-METARANG/core-microservices) · [`world-3d-server`](https://github.com/WORLD-OF-METARANG/world-3d-server)
- **Каталогизированные алгоритмы ядра (`GOV-ALGO-10`):** [`ALG-SEC-01`](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/src/components/utils/SafeHtml.tsx#L101-L126) (parseAttributes) · [Центральный реестр](https://github.com/WORLD-OF-METARANG/core-algorithms/blob/main/catalog/algorithms-registry.json)
- **Единая таблица Master Google Sheet (10 вкладок, публичные ссылки):** [1. `Discussions_Queue`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1003#gid=1003) · [2. `Repo_Registry`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=0#gid=0) · [3. `Issues_Queue`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1002#gid=1002) · [4. `Dashboard_Summary`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1001#gid=1001) · [5. `Repo_Readmes_Master`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=656180027#gid=656180027) · [6. `Org_Audit_Snapshots`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1005#gid=1005) · [7. `Contributors_Master`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=483767247#gid=483767247) · [8. `Forensic_Bugs_Tracker`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=491700838#gid=491700838) · [9. `Historical_Tasks_Catalog`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=25717900#gid=25717900) · [10. `Core_Algorithms_Registry`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1804485187#gid=1804485187)
<!-- METARANG-GOV-GRAPH:END -->
