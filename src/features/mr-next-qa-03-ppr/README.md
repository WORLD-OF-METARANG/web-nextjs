# `src/features/mr-next-qa-03-ppr` — مستندات ماژول مهندسی متارنگ | MetaRang Module Documentation

<!-- METARANG-TASK:MR-NEXT-QA-03-PPR:START -->
## 📦 مشخصات معماری و اجرایی تسک `MR-NEXT-QA-03-PPR` | Task Module Specification

- **عنوان تسک / Title:** [MR-NEXT-QA-03-PPR] فاز ۳: پیاده‌سازی و تست موازی معماری Partial Prerendering (PPR)، کشینگ تگ‌محور و بهینه‌سازی i18n و ماژول‌های سه‌بعدی | رزومه بین الملل متن باز
- **ایشوی مرجع در مرکز فرماندهی / Master Hub Issue:** [WORLD-OF-METARANG/task-hub#51](https://github.com/WORLD-OF-METARANG/task-hub/issues/51)
- **مخزن فعلی / Current Repository:** `WORLD-OF-METARANG/web-nextjs`
- **مخازن همکار در این تسک / Participating Repositories:** `web-nextjs`, `NONE`
- **مسیر ماژول / Target Directory:** `src/features/mr-next-qa-03-ppr/`
- **علت معماری ایجاد این دایرکتوری / Architectural Rationale:**  
  ایزوله‌سازی ماژول رابط کاربری در معماری Feature-Sliced فرانت‌اند و اتصال تمیز به `@world-of-metarang/shared-sdk` بدون آلودگی کامپوننت‌های سراسری.

### الزامات قطعی و معیارهای پذیرش (`Mandatory Spec`)
پیشبرد موازی معماری کشینگ چندسطحی و تست‌نویسی آن در `WORLD-OF-METARANG/web-nextjs` در ارتباط با بک‌اند Go:
1. **تفکیک کامپوننت‌های سرور (RSC) و کلاینت و تست مرزهای `Suspense`:** محدود کردن `'use client'` صرفاً به برگ‌های پایانی درخت DOM (`onClick`, `onChange`, `useState`, `useEffect`, WebSockets)، انتقال واکشی داده به Server Components، رندر فوری پوسته ایستا (نظیر `PropertyStaticShell`) با TTFB حدود ۵۰ میلی‌ثانیه و استریمینگ بخش‌های پویا (نظیر `DynamicFinancialStats`) درون `<Suspense>`.
2. **خط لوله کشینگ تگ‌محور (Granular Cache Tagging & Invalidation):** افزودن تگ‌های مفهومی دانه‌بندی‌شده (`property-${propertyId}`, `properties-list`, `global-catalog`) با `revalidate: 86400` و هدر `X-Internal-Token` در سرویس‌های واکشی سروری و تست یکپارچه‌سازی اندپوینت `POST /api/v1/revalidate` برای عملکرد دقیق `revalidateTag` در ابطال کش فایل‌سیستم/Redis هنگام دریافت وب‌هوک از Go.
3. **افراز دیکشنری‌های چندزبانه (Chunked i18n Dictionaries):** تفکیک ترجمه‌ها به فضاهای نام مجزا (`common.json`, `properties.json`, `governance.json`, `metaverse3d.json`)، محافظت از `getDictionary.ts` با `import 'server-only'` و نوشتن تست ابطال آنی تگ ترجمه (مانند `i18n-fa-properties`) از کش.
4. **ایزوله‌سازی و بارگذاری تنبل (Lazy Loading) ماژول‌های سه‌بعدی و سوکت‌ها:** پیاده‌سازی `next/dynamic` با `ssr: false` و `useInView` (`triggerOnce: true`, `rootMargin: '200px 0px'`) برای کامپوننت‌های سنگین Three.js / WebGL (نظیر `PropertyScene3D` در `Interactive3DViewerWrapper`) جهت حذف Long Tasks.

### چک‌لیست مراحل اجرا و ارزیابی (`review:stage`)
- [ ] **Stage 1:** پیاده‌سازی اسکلت ماژول و اتصال به تایپ‌ها/قراردادهای استاندارد (`shared-contracts` / `shared-sdk`)
- [ ] **Stage 2:** تکمیل منطق اصلی، پوشش تست‌های خودکار و درخواست داوری میانی با برچسب `review:stage`
- [ ] **Stage 3:** پاس شدن ۱۰۰٪ گیت‌های امنیتی `ci-actions@v2` و تایید نهایی **Gemini 3.8 AI Spec Hard Gate**
<!-- METARANG-TASK:MR-NEXT-QA-03-PPR:END -->
