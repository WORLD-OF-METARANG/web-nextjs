# `src/features/mr-next-qa-05-sec` — مستندات ماژول مهندسی متارنگ | MetaRang Module Documentation

<!-- METARANG-TASK:MR-NEXT-QA-05-SEC:START -->
## 📦 مشخصات معماری و اجرایی تسک `MR-NEXT-QA-05-SEC` | Task Module Specification

- **عنوان تسک / Title:** [MR-NEXT-QA-05-SEC] فاز ۵: ایمن‌سازی جامع فرانت‌اند، پاکسازی XSS با DOMPurify، هدرهای CSP/HSTS و محافظت HMAC-SHA256 درگاه کش منطبق بر افتا و OWASP ASVS | رزومه بین الملل متن باز
- **ایشوی مرجع در مرکز فرماندهی / Master Hub Issue:** [WORLD-OF-METARANG/task-hub#53](https://github.com/WORLD-OF-METARANG/task-hub/issues/53)
- **مخزن فعلی / Current Repository:** `WORLD-OF-METARANG/web-nextjs`
- **مخازن همکار در این تسک / Participating Repositories:** `web-nextjs`, `NONE`
- **مسیر ماژول / Target Directory:** `src/features/mr-next-qa-05-sec/`
- **علت معماری ایجاد این دایرکتوری / Architectural Rationale:**  
  ایزوله‌سازی ماژول رابط کاربری در معماری Feature-Sliced فرانت‌اند و اتصال تمیز به `@world-of-metarang/shared-sdk` بدون آلودگی کامپوننت‌های سراسری.

### الزامات قطعی و معیارهای پذیرش (`Mandatory Spec`)
ایمن‌سازی کامل `WORLD-OF-METARANG/web-nextjs` و استقرار تست‌های امنیتی خودکار منطبق بر دستورالعمل‌های مرکز افتا، خانواده ISO/IEC 27034 و OWASP ASVS به عنوان الگوی مرجع امنیتی برای سایر مخازن سازمان:
1. **تست حاکمیت مرز داده و عدم نشت اسرار (Secret & Boundary Audit):** اسکریپت تست CI جهت اسکن سورس و باندل خروجی کلاینت (`.next/static`) برای تضمین عدم نشت کلیدهای ارتباط بین‌سرویسی یا توکن‌های حساس در کدهای کلاینت یا متغیرهای `NEXT_PUBLIC_`.
2. **تست نفوذ XSS و پاکسازی ورودی‌ها (DOMPurify Sanitization):** پیاده‌سازی `DOMPurify` (ایزومورفیک/سرور-سازگار) برای پاکسازی متون ارسالی کاربران در بخش‌های پرسش‌وپاسخ، مقالات و نظرات شهروندی پیش از رندر و نوشتن تست‌های تزریق پی‌لودهای مخرب XSS در تمامی اینپوت‌ها.
3. **ممیزی و تست هدرهای امنیتی در Middleware:** ثبت و تست خودکار حضور هدرهای `Content-Security-Policy (CSP)`, `Strict-Transport-Security (HSTS)` و `X-Frame-Options` در پاسخ‌های HTTP.
4. **حفاظت رمزنگاری درگاه ابطال کش در برابر Replay و DoS:** الزام امضای `HMAC-SHA256` در هدر `X-Revalidation-Signature` به همراه اعتبارسنجی پنجره زمانی `Timestamp` روی `/api/revalidate` و `/api/v1/revalidate` و تست رد خودکار (`HTTP 401/403`) درخواست‌های فاقد امضا، جعلی یا تکرارشده قدیمی.
5. **اسکن خودکار آسیب‌پذیری وابستگی‌ها (SCA / SAST):** صفر بودن آسیب‌پذیری‌های `Critical` و `High` در کتابخانه‌ها در پایپ‌لاین CI.

### چک‌لیست مراحل اجرا و ارزیابی (`review:stage`)
- [ ] **Stage 1:** پیاده‌سازی اسکلت ماژول و اتصال به تایپ‌ها/قراردادهای استاندارد (`shared-contracts` / `shared-sdk`)
- [ ] **Stage 2:** تکمیل منطق اصلی، پوشش تست‌های خودکار و درخواست داوری میانی با برچسب `review:stage`
- [ ] **Stage 3:** پاس شدن ۱۰۰٪ گیت‌های امنیتی `ci-actions@v2` و تایید نهایی **Gemini 3.8 AI Spec Hard Gate**
<!-- METARANG-TASK:MR-NEXT-QA-05-SEC:END -->
