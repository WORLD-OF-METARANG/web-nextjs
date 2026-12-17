# `src/features/mr-next-qa-02b` — مستندات ماژول مهندسی متارنگ | MetaRang Module Documentation

<!-- METARANG-TASK:MR-NEXT-QA-02B:START -->
## 📦 مشخصات معماری و اجرایی تسک `MR-NEXT-QA-02B` | Task Module Specification

- **عنوان تسک / Title:** [MR-NEXT-QA-02B] فاز ۲: پیاده‌سازی پایپ‌لاین کنترل کیفیت GitHub Actions، ممیزی خودکار کاراکترهای SEO، اعتبارسنج E2E اسکیما (JSON-LD)، axe-core و Lighthouse CI | رزومه بین الملل متن باز
- **ایشوی مرجع در مرکز فرماندهی / Master Hub Issue:** [WORLD-OF-METARANG/task-hub#50](https://github.com/WORLD-OF-METARANG/task-hub/issues/50)
- **مخزن فعلی / Current Repository:** `WORLD-OF-METARANG/web-nextjs`
- **مخازن همکار در این تسک / Participating Repositories:** `web-nextjs`, `NONE`
- **مسیر ماژول / Target Directory:** `src/features/mr-next-qa-02b/`
- **علت معماری ایجاد این دایرکتوری / Architectural Rationale:**  
  ایزوله‌سازی ماژول رابط کاربری در معماری Feature-Sliced فرانت‌اند و اتصال تمیز به `@world-of-metarang/shared-sdk` بدون آلودگی کامپوننت‌های سراسری.

### الزامات قطعی و معیارهای پذیرش (`Mandatory Spec`)
تکمیل پایپ‌لاین کنترل کیفیت خودکار در GitHub Actions بر پایه زیرساخت فاز ۱ (`MR-NEXT-QA-01`) و رجیستری JSON-LD (`MR-NEXT-QA-02A`) — ۴۰ ساعت کاری:
1. **خزشگر ممیزی SEO (`npm run test:seo`):** پیمایش تمام ۳۲ الگوی مسیر استاتیک و داینامیک در تمامی زبان‌های فعال؛ بررسی وجود، یکتایی و بازه طول کاراکترهای `<title>` و `<meta name="description">`، تگ‌های `canonical`, `hreflang`, `OpenGraph`، سلسله‌مراتب `H1`–`H6` و صحت ویژگی‌های `lang` و `dir` (`rtl`/`ltr`).
2. **اعتبارسنجی E2E اسکیما (`npm run test:schema:e2e`):** استخراج JSON-LD مستقیماً از HTML خام پاسخ سرور (SSR/RSC) در تمام مسیرها و زبان‌ها و تطبیق `@context`, `@type`, کلیدهای اجباری و تایپ فیلدها با `src/schemas/json-ld/`.
3. **تست خودکار دسترس‌پذیری (`axe-core`):** شناسایی و گزارش خطاهای Accessibility به تفکیک سطح اهمیت، عنصر درگیر و URL.
4. **دروازه Google Lighthouse CI (موبایل و دسکتاپ):** اجرا روی قالب‌های متمایز صفحات (Page Archetypes) در دو جهت راست‌به‌چپ (`fa`) و چپ‌به‌راست (`en`) جهت ارزیابی Performance، Accessibility، Best Practices و SEO بدون Timeout شدن رانرها و ذخیره گزارش‌ها به صورت Artifact.
- **مرزبندی دامنه توافق‌شده (Out of Scope فاز ۲):** این ساب‌ایشو مختص استقرار موتورهای تست، ممیزی خودکار، گزارش‌دهی دقیق و اتصال به CI است؛ بازنویسی محتوایی متون صفحات و بهینه‌سازی معماری رندر/کش محصول در فازهای ۳ تا ۵ (`MR-NEXT-QA-03-PPR` تا `MR-NEXT-QA-05-SEC`) انجام می‌شود.

### چک‌لیست مراحل اجرا و ارزیابی (`review:stage`)
- [ ] **Stage 1:** پیاده‌سازی اسکلت ماژول و اتصال به تایپ‌ها/قراردادهای استاندارد (`shared-contracts` / `shared-sdk`)
- [ ] **Stage 2:** تکمیل منطق اصلی، پوشش تست‌های خودکار و درخواست داوری میانی با برچسب `review:stage`
- [ ] **Stage 3:** پاس شدن ۱۰۰٪ گیت‌های امنیتی `ci-actions@v2` و تایید نهایی **Gemini 3.8 AI Spec Hard Gate**
<!-- METARANG-TASK:MR-NEXT-QA-02B:END -->
