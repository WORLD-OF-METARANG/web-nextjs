# `src/features/mr-next-qa-04-api` — مستندات ماژول مهندسی متارنگ | MetaRang Module Documentation

<!-- METARANG-TASK:MR-NEXT-QA-04-API:START -->
## 📦 مشخصات معماری و اجرایی تسک `MR-NEXT-QA-04-API` | Task Module Specification

- **عنوان تسک / Title:** [MR-NEXT-QA-04-API] فاز ۴: پوشش تست صحت انتشار داده‌های داینامیک API، تاب‌آوری خطاهای Gateway و اتوماسیون تعاملی تمامی ورودی‌ها و فرم‌ها | رزومه بین الملل متن باز
- **ایشوی مرجع در مرکز فرماندهی / Master Hub Issue:** [WORLD-OF-METARANG/task-hub#52](https://github.com/WORLD-OF-METARANG/task-hub/issues/52)
- **مخزن فعلی / Current Repository:** `WORLD-OF-METARANG/web-nextjs`
- **مخازن همکار در این تسک / Participating Repositories:** `web-nextjs`, `NONE`
- **مسیر ماژول / Target Directory:** `src/features/mr-next-qa-04-api/`
- **علت معماری ایجاد این دایرکتوری / Architectural Rationale:**  
  ایزوله‌سازی ماژول رابط کاربری در معماری Feature-Sliced فرانت‌اند و اتصال تمیز به `@world-of-metarang/shared-sdk` بدون آلودگی کامپوننت‌های سراسری.

### الزامات قطعی و معیارهای پذیرش (`Mandatory Spec`)
تضمین صحت دریافت، پردازش و رندر داده‌های داینامیک دریافتی از میکروسرویس‌های هسته Go / API Gateway و تست خودکار تمامی تعاملات کاربری در سراسر ۶۰+ صفحه `WORLD-OF-METARANG/web-nextjs`:
1. **تست صحت انتشار داده‌های داینامیک (API Data Rendering Integrity):** نوشتن تست‌های خودکار برای داشبوردهای شهروندی، تالارهای معاملات دارایی‌های دیجیتال، املاک تجاری قرمز، مسکونی زرد و آموزشی آبی، سامانه‌های رأی‌گیری و حد تأثیر، و بخش‌های تحلیل بلاک‌چین (توکن‌های `PSC` و `PSD`) با تطابق ۱۰۰٪ مقادیر پی‌لود JSON (قیمت لحظه‌ای، موجودی کیف‌پول، کارمزد تراکنش‌ها) با مقادیر رندر شده در DOM بدون بروز `undefined` یا `NaN`.
2. **تست سناریوهای خطا و قطعی API (Error Handling & Resilience):** شبیه‌سازی پاسخ‌های `500`, `404`, `429 Rate Limit` و `Timeout` از سمت Gateway و اثبات عملکرد صحیح `Error Boundary` و وضعیت‌های `Fallback` بدون کرش صفحه.
3. **اتوماسیون جامع تمامی ورودی‌ها و فرم‌ها (Inputs & Forms Automation):** شناسایی تمام فیلدهای `<input>`, `<textarea>`, `<select>`، فرم‌های جستجو، فیلترها، مودال‌ها و تب‌ها و نوشتن تست‌های تعاملی اعتبارسنجی (Validation)، مقادیر مرزی، مدیریت وضعیت (`useState`) و رویدادهای `onChange` و `onClick`.

### چک‌لیست مراحل اجرا و ارزیابی (`review:stage`)
- [ ] **Stage 1:** پیاده‌سازی اسکلت ماژول و اتصال به تایپ‌ها/قراردادهای استاندارد (`shared-contracts` / `shared-sdk`)
- [ ] **Stage 2:** تکمیل منطق اصلی، پوشش تست‌های خودکار و درخواست داوری میانی با برچسب `review:stage`
- [ ] **Stage 3:** پاس شدن ۱۰۰٪ گیت‌های امنیتی `ci-actions@v2` و تایید نهایی **Gemini 3.8 AI Spec Hard Gate**
<!-- METARANG-TASK:MR-NEXT-QA-04-API:END -->
