# MR-DOCS-AUTOSYNC-01 — Docs-Only Gate Alignment for `nextjs-suites.yml` (`web-nextjs`)

## English Summary
- Added a lightweight 3-second `detect-docs-only` job to `.github/workflows/nextjs-suites.yml` matching the canonical strict docs-only regex (`README.md`, `profile/README.md`, `GEMINI.md`, `AGENTS.md`, `docs/i18n/README.<lang>.md`, `docs/tasks/<UID>/README.md`).
- Pure documentation PRs (`web-nextjs#246`) and post-merge `push` events (`github.event.before..github.sha`, with safe `HEAD~1..HEAD` fallback when `before` is all zeros) skip heavy `code-quality`, `isolated-tests`, and `lighthouse` suites cleanly while any code, config, or workflow change runs 100% of ESLint, Knip, jscpd, isolated test, and Lighthouse suites.

## خلاصه فارسی
- جاب سبک `detect-docs-only` به ورک‌فلو `.github/workflows/nextjs-suites.yml` اضافه شد تا پول‌ریکویست‌ها و رویدادهای `push` پس از مرج که صرفاً شامل مستندات هستند بدون اجرای بیلد و لایت‌هاوس سنگین (و بدون ارسال هشدار خطای کاذب به بله) با موفقیت پاس شوند، در حالی که هر تغییر کدی تمامی تست‌های ESLint، Knip، jscpd، تست‌های ایزوله و Lighthouse را کامل اجرا می‌کند.
