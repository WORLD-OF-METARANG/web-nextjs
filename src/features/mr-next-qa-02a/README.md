# `src/features/mr-next-qa-02a` — مستندات ماژول مهندسی متارنگ | MetaRang Module Documentation

<!-- METARANG-TASK:MR-NEXT-QA-02A:START -->
## 📦 مشخصات معماری و اجرایی تسک `MR-NEXT-QA-02A` | Task Module Specification

- **عنوان تسک / Title:** [MR-NEXT-QA-02A] فاز ۲ (زیرساب‌ایشو ۲.۱): ایجاد رجیستری مرجع اسکیماهای JSON-LD (src/schemas/json-ld/)، مهاجرت کامل ۳۲ مسیر و یکپارچه‌سازی تولید و تست خودکار | رزومه بین الملل متن باز
- **ایشوی مرجع در مرکز فرماندهی / Master Hub Issue:** [WORLD-OF-METARANG/task-hub#49](https://github.com/WORLD-OF-METARANG/task-hub/issues/49)
- **مخزن فعلی / Current Repository:** `WORLD-OF-METARANG/web-nextjs`
- **مخازن همکار در این تسک / Participating Repositories:** `web-nextjs`, `NONE`
- **مسیر ماژول / Target Directory:** `src/features/mr-next-qa-02a/`
- **علت معماری ایجاد این دایرکتوری / Architectural Rationale:**  
  ایزوله‌سازی ماژول رابط کاربری در معماری Feature-Sliced فرانت‌اند و اتصال تمیز به `@world-of-metarang/shared-sdk` بدون آلودگی کامپوننت‌های سراسری.

### الزامات قطعی و معیارهای پذیرش (`Mandatory Spec`)
ایجاد تنها مرجع معتبر (Single Source of Truth) تولید و اعتبارسنجی اسکیماهای JSON-LD در `WORLD-OF-METARANG/web-nextjs` (زیرساب‌ایشوی پیش‌نیاز فاز ۲ — ۵۶ ساعت کاری):
1. **دایرکتوری مرجع `src/schemas/json-ld/` و `index.manifest.json`:** ثبت تک‌فایل‌های استاندارد JSON منطبق با `Schema.org` (`organization`, `website`, `webpage`, `breadcrumb`, `real-estate-listing`, `financial-product`, `article-news`, `faq-page`, `profile-page` و ...) شامل `requiredFields`, `fieldTypes` و `template` به همراه نگاشت تمام ۳۲ مسیر قابل ایندکس (و استثنای صریح مسیرهای مدیریتی غیرقابل ایندکس نظیر `/admin` و `/news/admin`).
2. **مهاجرت ۱۰۰٪ صفحات و حذف JSON-LD دستی:** اتصال تمام ۳۲ مسیر هدف به کامپوننت مرکزی `JsonLdScript` در لایه Server Components با سریالایز امن و اصلاح اسکیماهای منسوخ یا ناسازگار (`ProfessionalService`, `SoftwareApplication` در `/version`, افزودن `ProfilePage` شهروندی، گراف وایت‌پیپر، تاریخ‌های ISO و `VideoObject`).
3. **تست ممیزی سورس و مقاومت در برابر تغییر (`npm run test:schema`):** شکست خودکار تست در صورت افزودن صفحه عمومی جدید بدون ثبت در `index.manifest.json`، وجود هرگونه `application/ld+json` دستی خارج از `JsonLdScript`، یا تغییر فیلد اجباری در فایل‌های JSON مرجع.

### چک‌لیست مراحل اجرا و ارزیابی (`review:stage`)
- [ ] **Stage 1:** پیاده‌سازی اسکلت ماژول و اتصال به تایپ‌ها/قراردادهای استاندارد (`shared-contracts` / `shared-sdk`)
- [ ] **Stage 2:** تکمیل منطق اصلی، پوشش تست‌های خودکار و درخواست داوری میانی با برچسب `review:stage`
- [ ] **Stage 3:** پاس شدن ۱۰۰٪ گیت‌های امنیتی `ci-actions@v2` و تایید نهایی **Gemini 3.8 AI Spec Hard Gate**
<!-- METARANG-TASK:MR-NEXT-QA-02A:END -->
