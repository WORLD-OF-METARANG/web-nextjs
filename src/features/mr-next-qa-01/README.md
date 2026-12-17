# `src/features/mr-next-qa-01` — مستندات ماژول مهندسی متارنگ | MetaRang Module Documentation

<!-- METARANG-TASK:MR-NEXT-QA-01:START -->
## 📦 مشخصات معماری و اجرایی تسک `MR-NEXT-QA-01` | Task Module Specification

- **عنوان تسک / Title:** [MR-NEXT-QA-01] فاز ۱: استانداردسازی محیط ایزوله Jules (.env.example)، راه‌اندازی Vitest/RTL، لایه MSW با پوشش ۱۰۰٪ APIها و خزشگر چندزبانه Playwright | رزومه بین الملل متن باز
- **ایشوی مرجع در مرکز فرماندهی / Master Hub Issue:** [WORLD-OF-METARANG/task-hub#48](https://github.com/WORLD-OF-METARANG/task-hub/issues/48)
- **مخزن فعلی / Current Repository:** `WORLD-OF-METARANG/web-nextjs`
- **مخازن همکار در این تسک / Participating Repositories:** `web-nextjs`, `NONE`
- **مسیر ماژول / Target Directory:** `src/features/mr-next-qa-01/`
- **علت معماری ایجاد این دایرکتوری / Architectural Rationale:**  
  ایزوله‌سازی ماژول رابط کاربری در معماری Feature-Sliced فرانت‌اند و اتصال تمیز به `@world-of-metarang/shared-sdk` بدون آلودگی کامپوننت‌های سراسری.

### الزامات قطعی و معیارهای پذیرش (`Mandatory Spec`)
آماده‌سازی مخزن `WORLD-OF-METARANG/web-nextjs` جهت بیلد و اجرای کاملاً ایزوله (Sandbox) در محیط Jules و GitHub Actions صرفاً با کپی `.env.example` به `.env.local` بدون نیاز به کلیدهای واقعی Production:
1. **استانداردسازی `.env.example`:** جایگزینی مقادیر واقعی با Mock استاندارد، تعریف متغیرهای سروری (`INTERNAL_GO_SERVICE_URL`, `INTERNAL_SERVICE_KEY`, کلید آزمایشی HMAC-SHA256) بدون پیشوند `NEXT_PUBLIC_`.
2. **زیرساخت Vitest و React Testing Library:** پیکربندی تست‌های واحد و یکپارچه‌سازی متناسب با Client Components و منطق Server Components.
3. **پوشش ۱۰۰٪ لایه Mock / MSW و Stub حداقلی Supabase:** پوشش کامل ۴۴ اندپوینت بک‌اند Go، ۲ اندپوینت Admin API ترجمه و ۵ Route Handler داخلی Next.js بدون ارسال درخواست به شبکه بیرونی.
4. **معماری داینامیک چندزبانه در Mock و خزشگر Playwright:** پشتیبانی داده‌محور از `getLangArray()` و `file_url` برای زبان‌های فعلی و جدید (`fa`, `en`, `ar`, `ru`, `zh` و ...) و خزش خودکار ۴۹ الگوی مسیر در هر زبان (۹۸+ مسیر در `fa/en`) شامل بررسی‌های پایه SEO، UI و ورودی‌ها.
5. **تعریف ۵ اسکریپت استاندارد در `package.json`:** عملیاتی بودن `test:unit`, `test:integration`, `test:e2e`, `test:seo`, `test:security`.
- **مرزبندی دامنه (Out of Scope فاز ۱):** بازطراحی محصول، تست عملکردی Supabase (فراتر از Stub بیلد/رندر)، اصلاح محتوای سئویی صفحات و فازهای PPR/DOMPurify در ساب‌ایشوهای فاز ۳ تا ۵ پیگیری می‌شوند.

### چک‌لیست مراحل اجرا و ارزیابی (`review:stage`)
- [ ] **Stage 1:** پیاده‌سازی اسکلت ماژول و اتصال به تایپ‌ها/قراردادهای استاندارد (`shared-contracts` / `shared-sdk`)
- [ ] **Stage 2:** تکمیل منطق اصلی، پوشش تست‌های خودکار و درخواست داوری میانی با برچسب `review:stage`
- [ ] **Stage 3:** پاس شدن ۱۰۰٪ گیت‌های امنیتی `ci-actions@v2` و تایید نهایی **Gemini 3.8 AI Spec Hard Gate**
<!-- METARANG-TASK:MR-NEXT-QA-01:END -->
