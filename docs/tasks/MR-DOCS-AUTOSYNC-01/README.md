# MR-DOCS-AUTOSYNC-01 — Docs-Only Gate Alignment for `nextjs-suites.yml` (`web-nextjs`)

## English Summary
- Added a lightweight 3-second `detect-docs-only` job to `.github/workflows/nextjs-suites.yml` matching the canonical strict docs-only regex (`README.md`, `profile/README.md`, `GEMINI.md`, `AGENTS.md`, `docs/i18n/README.<lang>.md`, `docs/tasks/<UID>/README.md`).
- Pure documentation PRs (`web-nextjs#246`) skip heavy `code-quality`, `isolated-tests`, and `lighthouse` suites cleanly while any code, config, or workflow PR runs 100% of ESLint, Knip, jscpd, isolated test, and Lighthouse suites.

## خلاصه فارسی
- جاب سبک `detect-docs-only` به ورک‌فلو `.github/workflows/nextjs-suites.yml` اضافه شد تا پول‌ریکویست‌های صرفاً مستندات بدون اجرای بیلد و لایت‌هاوس سنگین با موفقیت پاس شوند، در حالی که هر تغییر کدی تمامی تست‌های ESLint، Knip، jscpd، تست‌های ایزوله و Lighthouse را کامل اجرا می‌کند.
