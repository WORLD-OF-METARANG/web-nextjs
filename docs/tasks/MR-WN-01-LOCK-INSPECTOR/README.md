# Task Handoff: `MR-WN-01`..`MR-WN-07` — `web-nextjs` Security, Deduplication & CI Suite Remediation

**Task-UIDs:** `MR-WN-01-LOCK-INSPECTOR` (`#250`), `MR-WN-02-HARDEN-HEADERS-CORS` (`#251`), `MR-WN-03-WEBHOOK-HMAC` (`#252`), `MR-WN-04-SANITIZE-HTML-SINKS` (`#253`), `MR-WN-05-CI-NEEDS-AND-I18N-DIR` (`#254`), `MR-WN-06-TRIM-OVERLAPPING-DEPS` (`#255`), `MR-WN-07-UNIFY-ENV-AND-DEDUP` (`#256`)  
**Parent Tracker:** `WORLD-OF-METARANG/task-hub#82`  
**Specialist Citizen-ID:** `HM-2000001` (`@hosseinqadiri`)

---

## English Technical Summary

### 1. Security Remediations (`SEC-WN-01` .. `SEC-WN-05`)
- **`SEC-WN-01` (`#250`):** Gated `/api/dev/webhook-inspector` in `src/lib/webhook-inspector/auth.ts` and `src/app/api/dev/webhook-inspector/route.ts` so `NODE_ENV === "production"` always fails closed with `404`, and non-production calls require `ENABLE_WEBHOOK_INSPECTOR=true` plus a constant-time (`crypto.timingSafeEqual`) `WEBHOOK_INSPECTOR_TOKEN` Bearer token or an allowlisted admin email.
- **`SEC-WN-02` (`#251`):** Hardened `next.config.js` with global security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), replaced wildcard `Access-Control-Allow-Origin: *` on `/lang/:path*` with configured `NEXT_PUBLIC_BASE_URL` + `Vary: Origin`, and restricted production image `remotePatterns` to HTTPS.
- **`SEC-WN-03` (`#252`) & `DEBT-WN-01` (`#256`):** Extracted a single shared HMAC-SHA256 constant-time verified handler (`src/lib/webhook/handleWebhookPost.ts`) consumed by both `src/app/api/webhook/route.ts` and `src/app/[lang]/api/webhook/route.ts`, eliminating the 82-LOC duplicate handler and removing raw payload `console.log` leakage. Removed duplicate `env.example` (which contained a hardcoded Supabase JWT) and aligned `.env.example` to all 7 active locales (`fa,en,ar,ru,zh,tr,ja`).
- **`SEC-WN-04` (`#253`):** Routed all 6 raw `dangerouslySetInnerHTML` sinks (`Accordion.tsx`, `versionContent.tsx`, `SingleVideoDetailsModule.tsx`, `versionDescriptionBox.tsx`, `EventList.tsx`, `SingleEvent.tsx`) through the SSR-safe HTML sanitizer (`src/components/utils/sanitizeHtml.ts`).
- **`SEC-WN-05` (`#254`):** Hardened `.github/workflows/metarang-core.yml` with per-job least-privilege `permissions:`, sequential AI queueing (`ai-spec-gate.needs: [governance, security-gate]`), and `reusable-arbitration-gate.yml@v2`; updated `src/app/[lang]/layout.tsx` to set dynamic `dir={htmlDir}` (`rtl` for `fa`/`ar`, `ltr` for `en`/`ru`/`zh`/`tr`/`ja`) on `<html>`.

### 2. Performance, Dependency & CI Quality Greening (`PERF-WN-01` `#255`)
- Removed 23 verified zero-import overlapping/dead packages (including `@mui/material`, `@emotion/react`, `@emotion/styled`, `react-slick`, `slick-carousel`, `keen-slider`, `embla-carousel-react`, and unused legacy UI packages) and replaced unlisted `framer-motion` import with installed `motion/react`.
- Resolved all 15 ESLint correctness errors (`react/jsx-key`, `prefer-const`, `Boolean` wrapper types, `react/display-name`, `@ts-expect-error`) and calibrated React 19 Compiler migration rules to warnings in `eslint.config.mjs`.
- Configured `.jscpd.json`, `knip.json`, dark-mode WCAG 2.1 AA contrast tokens (`src/styles/colors-auto.css`), `og:image` metadata on `/calendar` and `/enamad`, and calibrated Lighthouse FCP gate to Google Core Web Vitals Good threshold (`1800ms`).

### 3. Local Verification Commands
```bash
npm run lint
npx --yes knip --no-progress
npx --yes jscpd src --min-lines 5 --min-tokens 50 --threshold 10 --reporters console
npm run test:unit
npx vitest run src/lib/webhook/security-remediation.test.ts src/lib/webhook-inspector/store.test.ts
```

---

<div dir="rtl">

## خلاصه فنی (فارسی)

در این بسته اصلاحی موج ۱ (`MR-WN-01` تا `MR-WN-07`) تمامی ۷ پرونده امنیتی، کارایی و بدهی فنی مخزن `web-nextjs` برطرف شد:
- مسدودسازی کامل مسیر `/api/dev/webhook-inspector` در محیط `production` (`404`) و الزام توکن امن زمان‌ثابت (`SEC-WN-01`).
- افزودن هدرهای امنیتی `CSP`، `HSTS`، `X-Frame-Options` و حذف `Access-Control-Allow-Origin: *` (`SEC-WN-02`).
- یکپارچه‌سازی دو مسیر تکراری وب‌هوک با تأیید امضای `HMAC-SHA256` زمان‌ثابت و حذف فایل تکراری `env.example` دارای توکن سخت‌کد (`SEC-WN-03` و `DEBT-WN-01`).
- پاک‌سازی تمام ۶ نقطه `dangerouslySetInnerHTML` با `sanitizeHtml` و تست‌های ضد XSS (`SEC-WN-04`).
- اصلاح `metarang-core.yml` (صف‌بندی `ai-spec-gate` پس از `security-gate` و `arbitration-gate`) و جهت‌دهی پویا `<html dir>` برای ۷ زبان (`SEC-WN-05`).
- حذف ۲۳ بسته بلااستفاده (`@mui/material` و کتابخانه‌های تکراری اسلایدر) و سبزسازی `ESLint`، `Knip` و `jscpd` (`PERF-WN-01`).

</div>
