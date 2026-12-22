<!-- METARANG-7LANG-HEADER-START -->
<!-- METARANG-DOC-REV: 2026-12-20T20:32:07Z | 2ed45abd8898 -->
<div dir="ltr" lang="zh-CN" itemscope itemtype="https://schema.org/SoftwareSourceCode">
  <meta itemprop="name" content="WORLD-OF-METARANG / web-nextjs" />
  <meta itemprop="codeRepository" content="https://github.com/WORLD-OF-METARANG/web-nextjs" />
  <meta itemprop="programmingLanguage" content="TypeScript, TSX, Next.js 16 App Router, Tailwind CSS 4" />
  <meta itemprop="license" content="https://www.gnu.org/licenses/agpl-3.0" />
  <meta itemprop="version" content="AUDIT-v2026.12.19-R3" />
  <meta itemprop="inLanguage" content="zh-CN" />

![Audit Version](https://raw.githubusercontent.com/WORLD-OF-METARANG/audit-engine/main/badges/org-audit-version.svg) ![40-Repo Readiness](https://raw.githubusercontent.com/WORLD-OF-METARANG/audit-engine/main/badges/org-stability.svg) ![8 Operational Flows](https://raw.githubusercontent.com/WORLD-OF-METARANG/audit-engine/main/badges/org-operational-flows.svg)

**官方语言版本 (7/7)：** [English](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/README.md) · [فارسی](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.fa.md) · [العربية](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.ar.md) · [Русский](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.ru.md) · [简体中文](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.zh.md) · [Türkçe](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.tr.md) · [日本語](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.ja.md)

> **架构定位** (`frontend-engineering` · `REPO-012`): 基于 Next.js 16.4.3 App Router 的 Metarang 公共多语言 SSR/ISR 门户 (`metarang.com`)，包含 31 个多语言页面、8 个 API 路由、22 套 `@schemaorg-rs/wasm` JSON-LD 结构化数据及 179 项 Vitest/Playwright 测试。
<!-- METARANG-7LANG-HEADER-END -->

# WORLD-OF-METARANG / `web-nextjs` (`REPO-012`)

**公共多语言 SSR/ISR 门户与 Google 富媒体 SEO 入口**（`GNU AGPL-3.0-only`），服务于 40 仓库 **Metarang 国际开源元宇宙**的 `metarang.com` 主域。基于 **Next.js 16.4.3**（`output: 'standalone'`）、**React 19.2.8**、**TypeScript 5.9.3**、**Tailwind CSS 4.3.3**、**MapLibre GL 6.4.1** 与 **Three.js 0.185**，提供公民档案、公民等级、新闻文章、视频学院、日历事件、白皮书及 3D 模型/视频流代理（基线提交 `2131b66eb100ab13ec20d700cb9f4d6a18d58bd3`）。

---

## 1. 架构角色与四维治理分类法 (4D Governance Taxonomy)

| 治理维度 | 源码核实基准值 (Ground-Truth) | 证据来源 |
| :--- | :--- | :--- |
| **仓库编号与标识** | `REPO-012` · `WORLD-OF-METARANG/web-nextjs` | `audit-engine/catalog/index-40-repos.json` |
| **包名称与版本** | `metarang-web-nextjs (Next.js 16.4.3 / React 19.2.8)` (`AGPL-3.0-only`) | `package.json`, `LICENSE` |
| **科学分支** | `frontend-engineering` (`stage5a-portals`, Wave `MR-README-02-WAVE2`) | `technical-analysis.json` (`2.3.0`) |
| **执行平面** | `Web-Portal-SSR-SPA · nextjs-standalone-ssr-isr` | `next.config.*` / `nginx.conf` / `Dockerfile` |
| **关键等级与就绪度** | Tier-1-Mission-Critical · **85%** (`AUDIT-v2026.12.19-R3`) | `FORENSIC_DOSSIER.md` |
| **基线提交 SHA** | `2131b66eb100ab13ec20d700cb9f4d6a18d58bd3` (`origin/main`) | `git rev-parse origin/main` |
| **代码库规模** | `871` tracked files · `67,774` non-test code LOC · `5,960` test LOC (`73,734` total) | Direct Git + AST scan |
| **导出符号与测试套件** | **`707`** exported symbols (`452` modules) · **`179`** tests (`20` Vitest = `158` cases + `5` Playwright E2E = `21` cases) | `code-graph/snapshots/repos/web-nextjs.symbols.json` |
| **映射 Bale 工作群组** | `5243326621` (`repo:web-nextjs`) | `github-bale-router/kv-seed.json` |
| **原子锁关联仓库** | `shared-sdk`, `i18n-engine`, `ui-ux`, `core-microservices`, `admin-panel`, `sso-web`, `ci-actions` | `repo-topology/topology/edges.json` |

---

## 2. 跨仓库架构与运行时执行流程图

### 2.1 跨仓库拓扑与爆炸半径流程图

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

### 2.2 运行时请求与身份认证时序图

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

## 3. 代码库结构解剖与核心导出符号总表

| 模块路径 | 代码行数 | 类型 | 核心导出符号 / 模块职责 |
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

## 4. 跨仓库契约、SDK 绑定与安全核验矩阵

| 契约 / 架构属性 | 源码核实状态 | 跨仓库关联节点 / 对齐目标 |
| :--- | :--- | :--- |
| **Localized App Router Surface** | `31` pages under `src/app/[lang]/` + `8` API route handlers (`output: 'standalone'`) | `core-microservices` (`api.metarang.com`), `admin-panel` |
| **Schema.org Rich Results** | `22` JSON-LD schemas in `src/schemas/json-ld/` validated via `@schemaorg-rs/wasm` & `google-rich-results-inspection.yml` | `metarang-media` GEO / Google Rich Results |
| **7-Language i18n Alignment** | Runtime Admin API fetch + local `fa`/`en` fallback; `.env.example` lists `fa,en,ar,ru,zh` (`tr,ja` queued in `MR-WN-03`) | `i18n-engine` (`1,819` keys × `7` locales) |
| **Dark-Mode & RTL Direction** | `<html className='dark'>` default (`layout.tsx:114`); `dir={langData.direction}` on `<main>` (`layout.tsx:149`, move to `<html>` in `MR-WN-03`) | `ui-ux` Dark-Mode + RTL (`fa-IR`) baseline |
| **SSO / `shared-sdk` Adoption** | `0` `@world-of-metarang/shared-sdk` imports (`accounts.irpsc.com` static link at `items.tsx:944`; PKCE queued in `MR-WN-04`) | `shared-sdk`, `sso-web`, `sso-core` |
| **HTTP Security Headers & Auth** | `SEC-WN-01` (CRITICAL): `/api/dev/webhook-inspector` misses `isWebhookInspectorAdmin`; `SEC-WN-02`: no CSP/HSTS in `next.config.js`; `SEC-WN-04`: 20+ unsanitized HTML sinks | `MR-WN-01`, `MR-WN-02` in `task-hub` |

### 4.1 标准集成与验证代码示例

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

## 5. 精确安装、同步、构建与测试命令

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

## 6. 环境变量与运行时配置矩阵

| 环境变量 | 作用域 | 必填 | 核实用途与安全边界 |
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

## 7. 零豁免四重治理门禁 `ci-actions@v2` (Zero-Override)

所有面向 `main` 或 `staging` 分支的 Pull Request 均受 `.github/workflows/metarang-core.yml` 及中央引擎 `WORLD-OF-METARANG/ci-actions@v2` 管控。严格禁止内联安全扫描豁免注释（`Zero-Override`），所有提交须附带 DCO 签名（`git commit -s`），且所有文件必须采用 LF（`\n`）换行符。

| 门禁名称 | 复用工作流 (`ci-actions@v2`) | 强制校验与不变量 |
| :--- | :--- | :--- |
| **1. 治理门禁 (Governance)** | `reusable-pr-governance.yml@v2` | 校验 Conventional Commit 标题、DCO `Signed-off-by`、有效 `Task-UID`、`Citizen-ID` (`HM-\d{4,10}`)、关联子工单与协议勾选。 |
| **2. 自动 CI (Auto-CI)** | `reusable-auto-ci.yml@v2` + Domain Gates | 自动执行代码规范检查 lint、TypeScript 类型检查 (`tsc --noEmit`)、单元/E2E 测试与框架质量门禁。 |
| **3. 安全门禁 (Security)** | `reusable-security-gate.yml@v2` | Gitleaks 密钥扫描、Semgrep SAST、Trivy 依赖漏洞扫描、第三方 Action 40 位 Commit SHA 锁定及 AI Redteam。 |
| **4. AI 规范门禁 (AI Spec)** | `reusable-ai-spec-gate.yml@v2` | `gemini-spec-hard-gate` 核验工单验收标准、`docs/tasks/<TASK-UID>/README.md` 及 5 项 KPI 执行质量。 |

---

## 8. `task-hub` Issue 优先流程、XP 账本与五大治理档案库

1. 推送分支之前，先在 `WORLD-OF-METARANG/task-hub` 确认对应波次主工单（史诗 `#97` -> 第二波 `#101` 对应 `MR-README-02-WAVE2`），并通过 GitHub Sub-Issues API 挂载本仓库子工单。
2. 所有提交必须使用 `git commit -s` 及包含 `(<TASK-UID>)` 的 Conventional Commits 规范，保持 7 语言文档完整同步，并在双语文件 `docs/tasks/<TASK-UID>/README.md` 记录交付详情。
3. 使用强制四段式双语 PR 模板（`Task-UID`、`Citizen-ID`、`Parent Hub Issue`、`Closes WORLD-OF-METARANG/<repo>#<num>` 及勾选 DCO/开源协议）提交审查，自动计入 **XP 贡献账本与国际开源履历**。

### 同步归档的五大治理档案库 (`AUDIT-v2026.12.19-R3`)
- **Vault 1 (`audit-engine`):** `catalog/frontend-engineering/web-nextjs/FORENSIC_DOSSIER.md` & `technical-analysis.json` (`schema_version: 2.3.0`)
- **Vault 2 (`code-graph`):** `snapshots/repos/web-nextjs.symbols.json`
- **Vault 3 (`repo-topology`):** `topology/agents-guides/web-nextjs.GEMINI.md`
- **Vault 4 (`executive-specs`):** `architecture/dossiers/frontend-engineering/web-nextjs-charter.md`
- **Vault 5 (`metarang-media`):** `geo-dossiers/web-nextjs.md`

</div>

---

<!-- METARANG-GOV-GRAPH:START -->
## 实时治理、跨仓库拓扑与主表（Master Sheet）图谱

![GOV-STAGE-11](https://img.shields.io/badge/GOV--STAGE--11-staging_%E2%86%92_Dokploy_%2B_k6_%E2%86%92_main-0ea5e9)

- **规范角色与架构层:** `web-nextjs` · `frontend` / `frontend-engineering` (`ci_profile: node-nextjs`) — Next.js 16 & React 19 main citizen portal with Three.js 3D, MapLibre GIS & Web3 | پورتال اصلی شهروندی متارنگ با Next.js 16، نقشه سه‌بعدی و وب۳
- **GOV-STAGE-11 交付路径:** `staging -> Dokploy Stage + Grafana k6 (AUD-05) -> main` (`dokploy_stage_enabled: true`)
- **治理控制平面仓库:** [`.github`](https://github.com/WORLD-OF-METARANG/.github) · [`task-hub`](https://github.com/WORLD-OF-METARANG/task-hub) · [`ci-actions`](https://github.com/WORLD-OF-METARANG/ci-actions) · [`executive-specs`](https://github.com/WORLD-OF-METARANG/executive-specs) · [`repo-topology`](https://github.com/WORLD-OF-METARANG/repo-topology) · [`code-graph`](https://github.com/WORLD-OF-METARANG/code-graph) · [`audit-engine`](https://github.com/WORLD-OF-METARANG/audit-engine) · [`ai-mcp-server`](https://github.com/WORLD-OF-METARANG/ai-mcp-server) · [`github-bale-router`](https://github.com/WORLD-OF-METARANG/github-bale-router) · [`core-algorithms`](https://github.com/WORLD-OF-METARANG/core-algorithms) · [动态治理宪章 `v2.3.0`](https://github.com/WORLD-OF-METARANG/executive-specs/blob/main/constitution/governance-constitution.json)
- **上游提供方:** [`ci-actions`](https://github.com/WORLD-OF-METARANG/ci-actions) · [`core-microservices`](https://github.com/WORLD-OF-METARANG/core-microservices) · [`faqhub-api`](https://github.com/WORLD-OF-METARANG/faqhub-api) · [`map-api`](https://github.com/WORLD-OF-METARANG/map-api) · [`multiverse-foundation`](https://github.com/WORLD-OF-METARANG/multiverse-foundation) · [`shared-sdk`](https://github.com/WORLD-OF-METARANG/shared-sdk) · [`sso-core`](https://github.com/WORLD-OF-METARANG/sso-core)
- **下游消费方（`LOCKSTEP` 协同节点）:** [`core-microservices`](https://github.com/WORLD-OF-METARANG/core-microservices) · [`world-3d-server`](https://github.com/WORLD-OF-METARANG/world-3d-server)
- **已编目核心算法（`GOV-ALGO-10`）:** [`ALG-SEC-01`](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/src/components/utils/SafeHtml.tsx#L101-L126) (parseAttributes) · [中央注册表](https://github.com/WORLD-OF-METARANG/core-algorithms/blob/main/catalog/algorithms-registry.json)
- **10 标签页主 Google Sheet 实时公开链接（Commenter 权限）:** [1. `Discussions_Queue`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1003#gid=1003) · [2. `Repo_Registry`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=0#gid=0) · [3. `Issues_Queue`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1002#gid=1002) · [4. `Dashboard_Summary`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1001#gid=1001) · [5. `Repo_Readmes_Master`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=656180027#gid=656180027) · [6. `Org_Audit_Snapshots`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1005#gid=1005) · [7. `Contributors_Master`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=483767247#gid=483767247) · [8. `Forensic_Bugs_Tracker`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=491700838#gid=491700838) · [9. `Historical_Tasks_Catalog`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=25717900#gid=25717900) · [10. `Core_Algorithms_Registry`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1804485187#gid=1804485187)
<!-- METARANG-GOV-GRAPH:END -->
