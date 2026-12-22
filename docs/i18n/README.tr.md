<!-- METARANG-7LANG-HEADER-START -->
<!-- METARANG-DOC-REV: 2026-12-20T20:32:07Z | 2ed45abd8898 -->
<div dir="ltr" lang="tr-TR" itemscope itemtype="https://schema.org/SoftwareSourceCode">
  <meta itemprop="name" content="WORLD-OF-METARANG / web-nextjs" />
  <meta itemprop="codeRepository" content="https://github.com/WORLD-OF-METARANG/web-nextjs" />
  <meta itemprop="programmingLanguage" content="TypeScript, TSX, Next.js 16 App Router, Tailwind CSS 4" />
  <meta itemprop="license" content="https://www.gnu.org/licenses/agpl-3.0" />
  <meta itemprop="version" content="AUDIT-v2026.12.19-R3" />
  <meta itemprop="inLanguage" content="tr-TR" />

![Audit Version](https://raw.githubusercontent.com/WORLD-OF-METARANG/audit-engine/main/badges/org-audit-version.svg) ![40-Repo Readiness](https://raw.githubusercontent.com/WORLD-OF-METARANG/audit-engine/main/badges/org-stability.svg) ![8 Operational Flows](https://raw.githubusercontent.com/WORLD-OF-METARANG/audit-engine/main/badges/org-operational-flows.svg)

**Resmi Diller (7/7):** [English](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/README.md) · [فارسی](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.fa.md) · [العربية](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.ar.md) · [Русский](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.ru.md) · [简体中文](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.zh.md) · [Türkçe](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.tr.md) · [日本語](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/docs/i18n/README.ja.md)

> **Mimari Rol** (`frontend-engineering` · `REPO-012`): Next.js 16.4.3 App Router tabanlı çok dilli SSR/ISR genel portalı (`metarang.com`): 31 yerelleştirilmiş sayfa, 8 API rotası, 22 `@schemaorg-rs/wasm` JSON-LD şeması, karanlık tema ve 179 Vitest/Playwright testi.
<!-- METARANG-7LANG-HEADER-END -->

# WORLD-OF-METARANG / `web-nextjs` (`REPO-012`)

40 depolu **Metarang Açık Kaynak Metaverse** ekosisteminin `metarang.com` üzerindeki resmi **Çok Dilli SSR/ISR Genel Portalı ve SEO Zengin Sonuçlar Vitrinidir** (`GNU AGPL-3.0-only`). **Next.js 16.4.3** (`output: 'standalone'`), **React 19.2.8**, **TypeScript 5.9.3**, **Tailwind CSS 4.3.3**, **MapLibre GL 6.4.1** ve **Three.js 0.185** üzerinde vatandaş profilleri, seviyeler, haber/makale, eğitim akademisi, takvim, whitepaper ve 3B model/video proxy rotalarını sunar (temel commit `2131b66eb100ab13ec20d700cb9f4d6a18d58bd3`).

---

## 1. Mimari Rol ve 4 Boyutlu Yönetişim Taksonomisi

| Yönetişim Boyutu | Doğrulanmış Kaynak Gerçek Değeri | Kanıt Kaynağı |
| :--- | :--- | :--- |
| **Depo Kimliği ve Kısa Adı** | `REPO-012` · `WORLD-OF-METARANG/web-nextjs` | `audit-engine/catalog/index-40-repos.json` |
| **Paket ve Sürüm** | `metarang-web-nextjs (Next.js 16.4.3 / React 19.2.8)` (`AGPL-3.0-only`) | `package.json`, `LICENSE` |
| **Bilim Dalı** | `frontend-engineering` (`stage5a-portals`, Wave `MR-README-02-WAVE2`) | `technical-analysis.json` (`2.3.0`) |
| **Yürütme Düzlemi** | `Web-Portal-SSR-SPA · nextjs-standalone-ssr-isr` | `next.config.*` / `nginx.conf` / `Dockerfile` |
| **Kritiklik ve Hazırlık** | Tier-1-Mission-Critical · **85%** (`AUDIT-v2026.12.19-R3`) | `FORENSIC_DOSSIER.md` |
| **Temel Commit SHA** | `2131b66eb100ab13ec20d700cb9f4d6a18d58bd3` (`origin/main`) | `git rev-parse origin/main` |
| **Kod Tabanı Ölçeği** | `871` tracked files · `67,774` non-test code LOC · `5,960` test LOC (`73,734` total) | Direct Git + AST scan |
| **Dışa Aktarılan Semboller ve Testler** | **`707`** exported symbols (`452` modules) · **`179`** tests (`20` Vitest = `158` cases + `5` Playwright E2E = `21` cases) | `code-graph/snapshots/repos/web-nextjs.symbols.json` |
| **Eşlenen Bale Çalışma Grubu** | `5243326621` (`repo:web-nextjs`) | `github-bale-router/kv-seed.json` |
| **Atomik Kilit Eşleri** | `shared-sdk`, `i18n-engine`, `ui-ux`, `core-microservices`, `admin-panel`, `sso-web`, `ci-actions` | `repo-topology/topology/edges.json` |

---

## 2. Çapraz Depo Mimarisi ve Çalışma Zamanı Akış Diyagramları

### 2.1 Çapraz Depo Topolojisi ve Etki Alanı Akış Şeması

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

### 2.2 İstek ve Kimlik Doğrulama Sıra Diyagramı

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

## 3. Kod Tabanı Anatomisi ve Temel Dışa Aktarılan Semboller

| Modül Yolu | Satır | Tür | Başlıca Dışa Aktarılan Semboller / Rol |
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

## 4. Sözleşmeler, SDK Bağlantıları ve Güvenlik Doğrulama Matrisi

| Sözleşme / Mimari Özellik | Kaynak Kodda Doğrulanmış Durum | Eş Depo / Hizalama Hedefi |
| :--- | :--- | :--- |
| **Localized App Router Surface** | `31` pages under `src/app/[lang]/` + `8` API route handlers (`output: 'standalone'`) | `core-microservices` (`api.metarang.com`), `admin-panel` |
| **Schema.org Rich Results** | `22` JSON-LD schemas in `src/schemas/json-ld/` validated via `@schemaorg-rs/wasm` & `google-rich-results-inspection.yml` | `metarang-media` GEO / Google Rich Results |
| **7-Language i18n Alignment** | Runtime Admin API fetch + local `fa`/`en` fallback; `.env.example` lists `fa,en,ar,ru,zh` (`tr,ja` queued in `MR-WN-03`) | `i18n-engine` (`1,819` keys × `7` locales) |
| **Dark-Mode & RTL Direction** | `<html className='dark'>` default (`layout.tsx:114`); `dir={langData.direction}` on `<main>` (`layout.tsx:149`, move to `<html>` in `MR-WN-03`) | `ui-ux` Dark-Mode + RTL (`fa-IR`) baseline |
| **SSO / `shared-sdk` Adoption** | `0` `@world-of-metarang/shared-sdk` imports (`accounts.irpsc.com` static link at `items.tsx:944`; PKCE queued in `MR-WN-04`) | `shared-sdk`, `sso-web`, `sso-core` |
| **HTTP Security Headers & Auth** | `SEC-WN-01` (CRITICAL): `/api/dev/webhook-inspector` misses `isWebhookInspectorAdmin`; `SEC-WN-02`: no CSP/HSTS in `next.config.js`; `SEC-WN-04`: 20+ unsanitized HTML sinks | `MR-WN-01`, `MR-WN-02` in `task-hub` |

### 4.1 Standart Entegrasyon ve Doğrulama Kod Parçası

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

## 5. Kesin Kurulum, Senkronizasyon, Derleme ve Test Komutları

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

## 6. Ortam Değişkenleri ve Çalışma Zamanı Yapılandırma Matrisi

| Ortam Değişkeni | Kapsam | Zorunlu | Doğrulanmış Kullanım ve Güvenlik Sınırı |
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

## 7. Sıfır İstisna 4 Kapılı `ci-actions@v2` Yönetişimi (Zero-Override)

`main` veya `staging` dalını hedefleyen tüm Pull Request'ler `.github/workflows/metarang-core.yml` üzerinden merkezi `WORLD-OF-METARANG/ci-actions@v2` motoruyla denetlenir. Satır içi tarayıcı atlama yönergeleri yasaktır (`Zero-Override`), her commit DCO imzası (`git commit -s`) gerektirir ve tüm dosyalar kesin LF (`\n`) satır sonu kullanır.

| Kapı | Yeniden Kullanılabilir İş Akışı (`ci-actions@v2`) | Zorunlu Kontroller ve Değişmezler |
| :--- | :--- | :--- |
| **1. Governance** | `reusable-pr-governance.yml@v2` | Conventional Commit PR başlığı, DCO `Signed-off-by`, geçerli `Task-UID`, `Citizen-ID` (`HM-\d{4,10}`), bağlı alt-issue ve lisans onayı. |
| **2. Auto-CI** | `reusable-auto-ci.yml@v2` + Domain Gates | Otomatik lint, TypeScript `tsc --noEmit`, birim/E2E testleri ve çerçeve kalite kapıları. |
| **3. Security Gate** | `reusable-security-gate.yml@v2` | Gitleaks gizli anahtar taraması, Semgrep SAST, Trivy bağımlılık taraması, 40 karakterli Action SHA sabitlemesi ve AI Redteam. |
| **4. AI Spec Gate** | `reusable-ai-spec-gate.yml@v2` | Kabul ölçütlerini, `docs/tasks/<TASK-UID>/README.md` varlığını ve 5 KPI kalite puanını doğrulayan `gemini-spec-hard-gate`. |

---

## 8. `task-hub` Issue-First İş Akışı, XP Defteri ve 5 Yönetişim Kasası

1. Herhangi bir dalı push etmeden önce `WORLD-OF-METARANG/task-hub` içindeki aktif Dalga Merkezi Issue'sunu (Epik `#97` -> Dalga 2 `#101`, `MR-README-02-WAVE2`) doğrulayın ve depo alt-issue'sunu GitHub Sub-Issues API ile bağlayın.
2. Tüm commit'leri `git commit -s` ve `(<TASK-UID>)` içeren Conventional Commits biçimiyle imzalayın, 7 dilde README eşitliğini koruyun ve çıktıları iki dilli `docs/tasks/<TASK-UID>/README.md` dosyasında belgeleyin.
3. Zorunlu 4 bölümlü iki dilli PR şablonunu (`Task-UID`, `Citizen-ID`, `Parent Hub Issue`, `Closes WORLD-OF-METARANG/<repo>#<num>` ve işaretli DCO/Lisans kutuları) kullanarak PR açın; onaylanan teslimatlar **XP Eşitlik Defteri ve Uluslararası Özgeçmişe** işlenir.

### Senkronize 5 Yönetişim Kasası Çıktıları (`AUDIT-v2026.12.19-R3`)
- **Vault 1 (`audit-engine`):** `catalog/frontend-engineering/web-nextjs/FORENSIC_DOSSIER.md` & `technical-analysis.json` (`schema_version: 2.3.0`)
- **Vault 2 (`code-graph`):** `snapshots/repos/web-nextjs.symbols.json`
- **Vault 3 (`repo-topology`):** `topology/agents-guides/web-nextjs.GEMINI.md`
- **Vault 4 (`executive-specs`):** `architecture/dossiers/frontend-engineering/web-nextjs-charter.md`
- **Vault 5 (`metarang-media`):** `geo-dossiers/web-nextjs.md`

</div>

---

<!-- METARANG-GOV-GRAPH:START -->
## Canlı Yönetişim, Çapraz Depo Topolojisi ve Master Sheet Grafiği

![GOV-STAGE-11](https://img.shields.io/badge/GOV--STAGE--11-staging_%E2%86%92_Dokploy_%2B_k6_%E2%86%92_main-0ea5e9)

- **Resmî Rol ve Mimari Katman:** `web-nextjs` · `frontend` / `frontend-engineering` (`ci_profile: node-nextjs`) — Next.js 16 & React 19 main citizen portal with Three.js 3D, MapLibre GIS & Web3 | پورتال اصلی شهروندی متارنگ با Next.js 16، نقشه سه‌بعدی و وب۳
- **GOV-STAGE-11 Teslimat Hattı:** `staging -> Dokploy Stage + Grafana k6 (AUD-05) -> main` (`dokploy_stage_enabled: true`)
- **Yönetişim Kontrol Düzlemi Depoları:** [`.github`](https://github.com/WORLD-OF-METARANG/.github) · [`task-hub`](https://github.com/WORLD-OF-METARANG/task-hub) · [`ci-actions`](https://github.com/WORLD-OF-METARANG/ci-actions) · [`executive-specs`](https://github.com/WORLD-OF-METARANG/executive-specs) · [`repo-topology`](https://github.com/WORLD-OF-METARANG/repo-topology) · [`code-graph`](https://github.com/WORLD-OF-METARANG/code-graph) · [`audit-engine`](https://github.com/WORLD-OF-METARANG/audit-engine) · [`ai-mcp-server`](https://github.com/WORLD-OF-METARANG/ai-mcp-server) · [`github-bale-router`](https://github.com/WORLD-OF-METARANG/github-bale-router) · [`core-algorithms`](https://github.com/WORLD-OF-METARANG/core-algorithms) · [Yaşayan Anayasa `v2.3.0`](https://github.com/WORLD-OF-METARANG/executive-specs/blob/main/constitution/governance-constitution.json)
- **Üst Akış Sağlayıcılar:** [`ci-actions`](https://github.com/WORLD-OF-METARANG/ci-actions) · [`core-microservices`](https://github.com/WORLD-OF-METARANG/core-microservices) · [`faqhub-api`](https://github.com/WORLD-OF-METARANG/faqhub-api) · [`map-api`](https://github.com/WORLD-OF-METARANG/map-api) · [`multiverse-foundation`](https://github.com/WORLD-OF-METARANG/multiverse-foundation) · [`shared-sdk`](https://github.com/WORLD-OF-METARANG/shared-sdk) · [`sso-core`](https://github.com/WORLD-OF-METARANG/sso-core)
- **Alt Akış Tüketiciler (`LOCKSTEP` Eşleri):** [`core-microservices`](https://github.com/WORLD-OF-METARANG/core-microservices) · [`world-3d-server`](https://github.com/WORLD-OF-METARANG/world-3d-server)
- **Kataloglanmış Çekirdek Algoritmalar (`GOV-ALGO-10`):** [`ALG-SEC-01`](https://github.com/WORLD-OF-METARANG/web-nextjs/blob/main/src/components/utils/SafeHtml.tsx#L101-L126) (parseAttributes) · [Merkezî Kayıt Defteri](https://github.com/WORLD-OF-METARANG/core-algorithms/blob/main/catalog/algorithms-registry.json)
- **Canlı 10 Sekmeli Master Google Sheet (Herkese Açık Yorumcu Bağlantıları):** [1. `Discussions_Queue`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1003#gid=1003) · [2. `Repo_Registry`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=0#gid=0) · [3. `Issues_Queue`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1002#gid=1002) · [4. `Dashboard_Summary`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1001#gid=1001) · [5. `Repo_Readmes_Master`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=656180027#gid=656180027) · [6. `Org_Audit_Snapshots`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1005#gid=1005) · [7. `Contributors_Master`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=483767247#gid=483767247) · [8. `Forensic_Bugs_Tracker`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=491700838#gid=491700838) · [9. `Historical_Tasks_Catalog`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=25717900#gid=25717900) · [10. `Core_Algorithms_Registry`](https://docs.google.com/spreadsheets/d/1kl5UEoJtUgxh6dbB0bJGO4TcqtfdxfSO4j-r-L9JrFk/edit?usp=sharing&gid=1804485187#gid=1804485187)
<!-- METARANG-GOV-GRAPH:END -->
