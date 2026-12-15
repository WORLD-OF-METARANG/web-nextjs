# گزارش فارسی تحویل تست‌ها — Issue #126

**تاریخ گزارش:** ۱۴۰۵/۰۹/۲۴ (۲۰۲۶-۱۲-۱۵)  
**مخزن:** `WORLD-OF-METARANG/web-nextjs`  
**شاخه بررسی‌شده:** `fix/issue-126-schema-ci-clean-base`  
**آخرین commit تغییرات معیار FCP:** `2e6c5dbed1a87614cf1f14d99e6979783449320f`  
**Issue مرجع:** [#126 — پایپ‌لاین SEO، Schema و Lighthouse](https://github.com/WORLD-OF-METARANG/web-nextjs/issues/126)

> این سند برای ارائه به کارفرما تهیه شده است. وضعیت هر تست بر اساس شواهد CI و فایل‌های همین شاخه گزارش شده است. «وجود تست»، «اجرای موفق تست» و «قبولی محصول در معیار» از هم تفکیک شده‌اند. نتیجه یک اجرای قدیمی به‌عنوان نتیجه آخرین commit معرفی نشده است.

---

## ۱. خلاصه مدیریتی

هدف Issue #126 جایگزینی بررسی دستی صفحات با پایپ‌لاین خودکار GitHub Actions است تا در Pull Requestها خطاهای TypeScript، Lint، Build، SEO، ساختار JSON-LD، Performance، Accessibility و Best Practices شناسایی و گزارش شوند.

زیرساخت تست در اجرای مبنا توانسته است اپلیکیشن را در محیط ایزوله build کند، تست‌ها را اجرا کند، ۳۲۹ آدرس چندزبانه را crawl کند، گزارش‌های Schema و SEO را تولید کند و ۱۲۰ گزارش Lighthouse بسازد. بااین‌حال، این به معنی سبز بودن کیفیت محصول نیست: ESLint و SEO دارای یافته‌های محصولی هستند و Lighthouse نیز در معیارهای امتیازی شکست داشته است.

**وضعیت نهایی تحویل در زمان تهیه این گزارش: تکمیل فنی بخش عمده تست‌ها و گزارش‌گیری؛ عدم احراز قبولی همه Quality Gateها.** اجرای CI روی commit نهایی تغییر FCP لغو شده است؛ بنابراین هنوز نمی‌توان گفت شرط جدید FCP زیر ۳۰۰ میلی‌ثانیه در اجرای کامل CI پاس شده است.

### وضعیت کلی

| حوزه | تست/قابلیت پیاده‌سازی شده؟ | آخرین نتیجه قابل استناد | وضعیت تحویل |
|---|---|---|---|
| نصب وابستگی‌ها و محیط ایزوله | بله | موفق در اجرای مبنا | انجام‌شده |
| Unit Tests | بله | ۳۱۸ موفق، صفر ناموفق | پاس |
| Integration Tests | بله | ۲۲۰ موفق، صفر ناموفق | پاس |
| MSW Coverage | بله | تولید و بررسی گزارش انجام شد | اجرا شده؛ درصد کامل در این گزارش معیار پذیرش مستقلی نیست |
| Production Build | بله | موفق | پاس |
| TypeScript | بله | `tsc --noEmit` موفق | پاس |
| ESLint | بله | ۱٬۴۱۵ خطا و ۹۴ هشدار در اجرای مبنا | مردود به‌علت یافته‌های کد محصول |
| E2E پایه | بله | موفق | پاس |
| UI Tests | بله | موفق | پاس |
| Contact Form Tests | بله | موفق | پاس |
| Security Tests | بله | موفق | پاس؛ جایگزین Dependency Audit نیست |
| SEO Crawl | بله | ۳۲۹/۳۲۹ صفحه پاسخ HTTP 200؛ ۲۳۵ ردیف یافته SEO | اجرا کامل؛ Quality Gate مردود |
| Accessibility (axe) | بله | ۲۰ یافته در ۳۲۹ صفحه | اجرا کامل؛ نیازمند اصلاح محصول |
| JSON-LD Browser Validation | بله | ۲۱۰ ترکیب locale/route موفق | پاس |
| Offline Schema.org | بله | ۳۶۷ payload، صفر خطا و صفر هشدار | پاس |
| Schema Beacon | بله | صفر Critical/High/Medium؛ ۵۷ Low recommendation | پاس در آستانه High |
| Lighthouse | بله، workflow مستقل | ۱۲۰/۱۲۰ گزارش تولید؛ چند Quality Gate مردود | اجرا کامل؛ معیارهای امتیازی پاس نیستند |
| FCP زیر ۳۰۰ms | بله، در commit جدید به‌صورت blocking | اجرای commit جدید لغو شده؛ نتیجه اندازه‌گیری موجود نیست | هنوز تأیید نشده |
| TTI زیر ۳۰۰ms | خیر، عمداً حذف شده | نسخه فعلی Lighthouse معیار قابل اتکا/پشتیبانی‌شده‌ای برای TTI ارائه نمی‌کند | عدم انطباق صریح با متن اولیه Issue؛ نیازمند تأیید کارفرما |

**اجرای مبنای تست‌ها:** Isolated Test Suite [#49500855856](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500855856) و Lighthouse [#49500856159](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500856159)، روی commit `4d20214471240d42fd11bae6fb49abbdd9a2de39).  
**اجرای commit جدید:** [Isolated Test Suite #49530602326](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49530602326) و [Lighthouse #49530602336](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49530602336) با وضعیت `cancelled`. این دو اجرا نتیجه قبولی یا مردودی commit جدید را مشخص نمی‌کنند.

---

## ۲. تطبیق دقیق خواسته‌های Issue #126 با پیاده‌سازی

متن Issue #126 این موارد را درخواست کرده است:

1. Workflow جامع GitHub Actions برای TypeScript، Lint و Build در Pull Requestهای شاخه dev.
2. پیمایش خودکار تمام صفحات ایستا و داینامیک (۶۰+ صفحه) با Playwright.
3. بررسی وجود و یکتایی Title و کنترل تعداد کاراکتر آن.
4. بررسی وجود Description و شمارش کاراکتر آن در صفحات و زبان‌ها.
5. بررسی canonical، ساختار headingها و Open Graph.
6. استخراج و parse کردن JSON-LD و بررسی ساختار JSON و فیلدهای الزامی.
7. Lighthouse برای Performance، Accessibility، Best Practices و SEO.
8. کنترل FCP و TTI زیر ۳۰۰ میلی‌ثانیه.
9. Fail شدن خودکار Pull Request در صورت شکستن معیارها و ارائه گزارش دقیق صفحه مشکل‌دار.

### جدول انطباق

| خواسته Issue #126 | پیاده‌سازی فعلی | نتیجه/محدودیت |
|---|---|---|
| اجرای خودکار در GitHub Actions | دو workflow مجزا برای تست ایزوله و Lighthouse | انجام شده؛ هر دو برای push شاخه‌های fix/feat و PR به dev/main/staging تعریف شده‌اند |
| TypeScript `tsc --noEmit` | `npm run typecheck` | اجرا شده و در اجرای مبنا موفق |
| ESLint | `npm run lint` با گزارش JSON و Markdown | اجرا می‌شود؛ به‌علت خطاهای موجود در src شکست می‌خورد |
| آزمایش Build | `npm run build` در محیط mock | اجرا شده و موفق |
| Crawl صفحات استاتیک و داینامیک | Playwright translation-aware crawl | ۴۷ الگوی مسیر × ۷ زبان = ۳۲۹ URL؛ بیشتر از حداقل ۶۰ صفحه خواسته‌شده |
| Title | وجود، یکتایی و حداکثر طول | حداکثر ۷۰ کاراکتر؛ بدون حداقل طول |
| Meta Description | وجود، یکتایی و حداکثر طول | حداکثر ۱۶۰ کاراکتر؛ بدون حداقل طول |
| Canonical | شمارش و بررسی یکتایی | بررسی می‌شود؛ ۹ ردیف duplicate در اجرای مبنا |
| Headingها | بررسی تعداد H1 | دقیقاً یک H1 مورد انتظار است؛ ۹۱ ردیف یافته در اجرای مبنا |
| Open Graph | بررسی پنج property ضروری و تعداد هرکدام | بررسی می‌شود؛ ۷۹ ردیف missing/duplicate در اجرای مبنا |
| JSON-LD | استخراج، parse، کنترل رجیستری و فیلدها | تست واحد، E2E و offline پیاده‌سازی شده و نتایج مبنا موفق‌اند |
| Schema.org | اعتبارسنجی vocabulary/graph | ۳۶۷ payload؛ صفر خطا و صفر هشدار |
| Google-oriented schema checks | Schema Beacon | آستانه blocking برابر High؛ ۵۷ توصیه Low غیرمسدودکننده |
| Lighthouse Performance | امتیاز دسته و متریک‌ها | ۱۲۰ گزارش تولید شده؛ ۵۱ گزارش زیر امتیاز ۰٫۹۵ |
| Lighthouse Accessibility | دسته و auditهای مشخص | بررسی می‌شود؛ چهار گزارش دارای audit لینک متنی |
| Lighthouse Best Practices | حداقل امتیاز ۱٫۰۰ | سه گزارش زیر ۱٫۰۰ |
| Lighthouse SEO | حداقل امتیاز ۱٫۰۰ | ۱۲۰ از ۱۲۰ گزارش امتیاز ۱٫۰۰ |
| FCP < 300ms | blocking در نسخه فعلی | معیار به کد اضافه شده؛ اجرای کامل پس از تغییر هنوز نتیجه ندارد |
| TTI < 300ms | پیاده‌سازی نشده | از gate حذف شده؛ با عبارت اولیه Issue منطبق نیست |
| گزارش صفحه/معیار ناموفق | گزارش crawl، JSON و Markdown، خلاصه Lighthouse و artifactها | پیاده‌سازی شده |
| جلوگیری از ادعای قبولی در صورت شکست | Final required-suite gate | خطاهای Lint/SEO و Lighthouse باعث شکست workflow می‌شوند |

### نکته درباره محدوده اجرا

Issue به اجرای بررسی در PRهای شاخه `dev` اشاره می‌کند. Workflow فعلی PRهای مقصد `dev`، `main` و `staging` را نیز پوشش می‌دهد و push روی شاخه‌های `dev`، `main`، `feat/**` و `fix/**` را اجرا می‌کند. با این حال، PR فعلی #219 به `staging` هدف‌گذاری شده است، نه `dev`؛ این موضوع در وضعیت تحویل باید جداگانه حل شود.

---

## ۳. جزئیات تست‌های عمومی و CI

### ۳.۱ نصب و آماده‌سازی محیط

- نصب وابستگی‌ها با `npm ci`.
- آماده‌سازی `.env.local` از `.env.example`.
- استفاده از Node.js 22.19.0 در CI.
- آماده‌سازی snapshot ترجمه‌های زبان‌های فعال.
- راه‌اندازی Mock API محلی روی loopback.
- استفاده از مقادیر credential ساختگی؛ درخواست‌های تست به سرویس‌های واقعی محصول هدایت نمی‌شوند.
- نصب Chromium برای Playwright.

**نتیجه مبنا:** مراحل نصب، آماده‌سازی محیط، snapshot ترجمه و راه‌اندازی Mock API موفق بوده‌اند. بنابراین خطاهای گزارش‌شده در SEO/Lint را نباید بدون مدرک به خرابی runner یا نصب وابستگی‌ها نسبت داد.

### ۳.۲ Unit Tests

- فرمان: `npm run test:unit`
- ابزار: Vitest
- نتیجه مبنا: **۳۱۸ تست موفق، صفر تست ناموفق**.

### ۳.۳ Integration Tests

- فرمان: `npm run test:integration`
- محدوده: `src/app`، `src/components` و `src/test`.
- شامل API route tests، utility integration، قراردادهای MSW و تست‌های موجود React Testing Library.
- نتیجه مبنا: **۲۲۰ تست موفق، صفر تست ناموفق**.

### ۳.۴ MSW Coverage

- فرمان: `npm run test:coverage`
- گزارش coverage و بررسی محدوده handlerهای MSW در CI تولید می‌شود.
- نتیجه مبنا: تولید گزارش و مرحله verification موفق بوده است.
- این گزارش پوشش handlerهای mock را بررسی می‌کند و نباید به‌عنوان پوشش کامل تمام کامپوننت‌های محصول تفسیر شود.

### ۳.۵ Build و TypeScript

- Build: `npm run build`
- TypeScript: `npm run typecheck` که `tsc --noEmit --pretty false` را اجرا می‌کند.
- نتیجه مبنا: هر دو موفق.

### ۳.۶ E2E، UI، Forms و Security

| تست | فرمان | نتیجه مبنا |
|---|---|---|
| E2E پایه بدون tagهای اختصاصی | `npm run test:e2e:core` | موفق |
| UI | `npm run test:ui` | موفق |
| فرم تماس | `npm run test:forms` | موفق |
| Security | `npm run test:security` | موفق |

**محدودیت:** موفقیت Security Tests به معنی پاک بودن تمام dependencyها از آسیب‌پذیری نیست. در `npm ci` تعداد ۸ advisory گزارش شده است: ۱ Low، ۵ Moderate، ۱ High و ۱ Critical. این اجرا package-level attribution ارائه نکرده و برای مشخص شدن پکیج‌های آسیب‌پذیر باید audit مستقل انجام شود.

---

## ۴. تست‌های SEO و معیارهای دقیق

### ۴.۱ دامنه Crawl

- ابزار: Playwright و فایل پیکربندی translation-aware.
- زبان‌های فعال در ماتریس: `fa, en, ar, ru, zh, ja, tr`.
- تعداد route pattern: ۴۷ (۱۵ استاتیک + ۳۲ داینامیک).
- تعداد URL: ۴۷ × ۷ = **۳۲۹**.
- نتیجه مبنا: **۳۲۹ از ۳۲۹ URL پاسخ HTTP 200**.
- هیچ زبانی به‌صورت خاموش از ماتریس حذف نشده است.
- همه آدرس‌ها با mock/snapshot کنترل‌شده اجرا شده‌اند.

### ۴.۲ Title

معیار فعلی:
- تگ `<title>` باید وجود داشته باشد.
- عنوان باید در محدوده یکتایی تعریف‌شده برای صفحات قرار گیرد.
- حداکثر طول: **۷۰ کاراکتر Unicode code point**.
- حداقل طول اعمال نمی‌شود.

نتیجه اجرای مبنا:
- خطای عبور از حداکثر طول Title ثبت نشد.
- اما duplicate title بین صفحات Articles و News وجود دارد و در بخش یافته‌های محصول فهرست شده است.

### ۴.۳ Meta Description

معیار فعلی:
- `meta[name="description"]` باید وجود داشته باشد.
- مقدار باید یکتا بودن مورد انتظار صفحات را رعایت کند.
- حداکثر طول: **۱۶۰ کاراکتر Unicode code point**.
- حداقل طول اعمال نمی‌شود.

نتیجه اجرای مبنا:
- خطای عبور از حداکثر طول Description ثبت نشد.
- duplicate description بین صفحات Articles و News گزارش شده است.
- ۱۴ ردیف collision شهروند/ارجاع ناشی از fixture آزمایشی است و به‌عنوان نقص قطعی production شمرده نمی‌شود.

### ۴.۴ Canonical

معیار: وجود یک canonical link برای هر سند؛ مقدار باید با URL canonical همان صفحه سازگار باشد.

نتیجه مبنا:
- **۹ ردیف duplicate canonical**.
- مسیرهای گزارش‌شده:
  - `ar:/calendar/1`
  - `ar:/citizens/hm-2000001/buildings`
  - `ar:/citizens/hm-2000001/wallet`
  - `zh:/education/category`
  - `en:/citizens/hm-2000001/referral`
  - `en:/education/category/general/basics/1`
  - `ja:/news/categories/general/sample-news`
  - `ru:/education`
  - `ru:/enamad`

### ۴.۵ Heading Structure

معیار: دقیقاً یک H1 در صفحه رندرشده؛ headingهای دیگر باید در سلسله‌مراتب معنایی مناسب قرار گیرند.

نتیجه مبنا:
- **۹۱ ردیف یافته در ۱۳ route pattern**، تکرارشده در هر ۷ زبان.
- ۷ مسیر بدون H1:
  - `/calendar/1`
  - `/citizens/hm-2000001/buildings`
  - `/citizens/hm-2000001/referral`
  - `/citizens/hm-2000001/summary`
  - `/citizens/hm-2000001/wallet`
  - `/versions`
  - `/versions/1.0`
- ۵ مسیر دارای دو H1:
  - `/education`
  - `/rand-id/hm`
  - `/whitepaper`
  - `/education/category/general`
  - `/education/category/general/basics`
- یک مسیر دارای سه H1:
  - `/education/category/general/basics/1`

### ۴.۶ Open Graph

معیار فعلی: هرکدام از propertyهای زیر باید دقیقاً یک بار در HTML وجود داشته باشد:
- `og:title`
- `og:description`
- `og:url`
- `og:type`
- `og:image`

نتیجه مبنا:
- **۷۹ ردیف یافته**؛ ۳۵ مورد missing و ۴۴ مورد duplicate.
- توزیع در گزارش crawl ثبت شده و باید برای اصلاح بر اساس artifact همان اجرا بررسی شود.
- این یافته‌ها از HTML رندرشده استخراج شده‌اند؛ صرفاً خطای parser یا قطع ارتباط crawl نیستند.

### ۴.۷ خلاصه SEO Crawl

| مرحله | تعداد بررسی‌شده | موفق | ناموفق/دارای یافته |
|---|---:|---:|---:|
| Page Crawl | ۳۲۹ | ۳۲۹ | ۰ |
| SEO Metadata | ۳۲۹ | ۱۸۷ صفحه بدون یافته | ۱۴۲ صفحه دارای یافته |
| Accessibility axe | ۳۲۹ | ۳۰۹ | ۲۰ |
| Schema page validation | ۳۲۹ | ۳۲۹ | ۰ |

تعداد ردیف‌های یافته SEO برابر **۲۳۵** است. این تعداد معادل ۲۳۵ باگ مستقل نیست؛ یک علت می‌تواند در چند زبان تکرار شود و duplicate check برای هر دو URL ردیف جدا ثبت می‌کند.

**Hreflang:** در محدوده پذیرش فعلی Issue #126 نیست و از gate اجباری SEO حذف شده است؛ صفر بودن/نبودن آن نباید به‌عنوان معیار پذیرش این Issue گزارش شود.

---

## ۵. تست‌های Schema و JSON-LD

اعتبارسنجی Schema در چند لایه مستقل انجام می‌شود؛ خروجی این ابزارها معادل تست رسمی Google نیست.

### ۵.۱ Registry و Contract Unit Tests

- فرمان: `npm run test:schema`
- فایل‌های اصلی: تست رجیستری و تست سیاست Google rich-result.
- بررسی templateهای ثبت‌شده، فیلدهای لازم، نوع داده، URL/date، route manifest، تطبیق زبان و سیاست featureهای Google.
- نتیجه ثبت‌شده در اجرای پیشین: تست‌های registry و Google policy موفق بوده‌اند؛ شمارش دقیق به اجرای commit مبنا وابسته است و در نتیجه CI نهایی ۴d به‌عنوان عدد مستقل در این گزارش ادعا نشده است.

### ۵.۲ Browser E2E JSON-LD

- فرمان: `npm run test:schema:e2e`
- صفحه با سرور standalone و HTML واقعی رندرشده بررسی می‌شود.
- تمام scriptهای `application/ld+json` استخراج و parse می‌شوند.
- نوع Schema باید با route manifest سازگار باشد.
- فیلدها و ساختارهای لازم مطابق registry بررسی می‌شوند.
- graphهای تو در توی `@graph` نیز بررسی می‌شوند.
- زبان‌ها: ۷ زبان فعال.
- دامنه تست: ۳۰ indexable route pattern × ۷ زبان = **۲۱۰ ترکیب locale/route**.
- نتیجه مبنا: **۲۱۰ از ۲۱۰ موفق**.

### ۵.۳ Offline Schema.org Vocabulary Validation

- فرمان: `npm run test:schema:offline`
- ابزار: `@schemaorg-rs/wasm@0.3.0`.
- حالت: `baseline`؛ اعتبار vocabulary و graph در Schema.org.
- ورودی: payloadهای JSON-LD استخراج‌شده از E2E.
- نتیجه مبنا: **۳۶۷ payload، صفر error و صفر warning**.
- نسخه vocabulary بسته: Schema.org **30.0**؛ نسخه upstream بررسی‌شده در مستندات 30.1 بوده است. بنابراین نباید ادعا شود که این بسته دقیقاً با آخرین vocabulary upstream برابر است.
- این validator رسمی Schema.org Validator نیست و Google eligibility را در این مرحله ارزیابی نمی‌کند.

### ۵.۴ Schema Beacon

- Action: `MrLouisWright/schema-beacon` با نسخه pin شده در workflow.
- آستانه شکست: `high`.
- خطای JSON-LD یا فیلدهای الزامی در severity مسدودکننده می‌تواند CI را fail کند.
- توصیه‌های سطح پایین‌تر در گزارش باقی می‌مانند اما blocking نیستند.
- نتیجه مبنا: **۳۶۷ ورودی؛ صفر Critical، صفر High، صفر Medium و ۵۷ Low recommendation**.
- نمونه حوزه توصیه‌ها: VideoObject، Organization، LocalBusiness، Article/NewsArticle و ProfilePage.

### ۵.۵ محدودیت تست Google رسمی

- Google Rich Results Test رسمی در CI اجرا نشده است.
- Google API عمومی پشتیبانی‌شده‌ای برای اجرای deterministic آن به‌عنوان CI gate در این پروژه استفاده نشده است.
- Search Console URL Inspection در صورت پیکربندی، نسخه indexed URL را گزارش می‌کند؛ لزوماً HTML تازه deployشده را تست نمی‌کند.
- پس از deploy باید URL عمومی واقعی با Google Rich Results Test و Schema.org Validator رسمی بررسی شود.
- موفقیت validatorهای داخلی، تضمین نمایش Rich Result در نتایج Google نیست.

---

## ۶. Lighthouse و Performance

Lighthouse در workflow مستقل `.github/workflows/lighthouse-performance.yml` اجرا می‌شود.

### ۶.۱ ماتریس تست

- ۳۰ indexable route archetype.
- ۲ زبان: فارسی و انگلیسی.
- ۲ device profile: Mobile و Desktop.
- مجموع: **۱۲۰ audit/report**.
- هر report با یک اجرای Lighthouse تولید می‌شود.
- گزارش‌های JSON و summary در artifact ذخیره می‌شوند.

### ۶.۲ معیارهای Quality Gate فعلی

| معیار | آستانه فعلی | نوع کنترل |
|---|---:|---|
| Performance category | حداقل ۰٫۹۵ | Blocking |
| Accessibility category / audit مورد تصریح | خطای audit مسدودکننده؛ `link-in-text-block` نیز blocking | Blocking |
| Best Practices category | حداقل ۱٫۰۰ | Blocking |
| SEO category | حداقل ۱٫۰۰ | Blocking |
| FCP | **کمتر از ۳۰۰ms** | Blocking در commit جدید |
| LCP | حداکثر ۲۵۰۰ms | Warning |
| TBT | حداکثر ۲۰۰ms | Warning |
| CLS | حداکثر ۰٫۱ | Warning |
| TTI | در gate استفاده نمی‌شود | حذف‌شده؛ دلیل در بخش تطبیق Issue آمده است |

در gate جدید، FCP باید برای تمام reportهای مورد انتظار موجود و عددی باشد و مقدار آن **strictly less than 300ms** باشد؛ مقدار ۳۰۰ms یا بیشتر، report مفقود، metric مفقود یا مقدار غیرعددی موجب شکست می‌شود.

**نکته حیاتی:** این آستانه در کد اضافه شده است، اما CI مربوط به commit جدید `2e6c5db` لغو شده است. در نتیجه در این زمان عدد واقعی FCP برای ماتریس کامل با gate جدید نداریم و نمی‌توانیم ادعای پاس شدن آن را مطرح کنیم.

### ۶.۳ نتیجه آخرین اجرای کامل Lighthouse (مبنای ۴d202144)

| شاخص | نتیجه |
|---|---|
| گزارش‌های تولیدشده | ۱۲۰ از ۱۲۰ |
| Performance | ۵۱ گزارش زیر ۰٫۹۵؛ میانگین ۰٫۸۹۷؛ کمینه ۰٫۶۲ |
| Best Practices | ۳ گزارش زیر ۱٫۰۰ |
| Accessibility | ۴ گزارش دارای امتیاز ۰٫۹۶؛ validator سخت‌گیرانه ۸ شکست را با شمارش category و audit جداگانه ثبت کرد |
| SEO | ۱۲۰ از ۱۲۰ با امتیاز ۱٫۰۰ |

نمونه‌های عملکرد ضعیف:
- صفحه اصلی فارسی در Mobile: امتیاز Performance برابر ۰٫۶۲، مقدار LCP برابر ۵٫۸ ثانیه و Speed Index برابر ۱۷٫۶ ثانیه.
- صفحات sample-news: مقدار LCP حدود ۱۴٫۸ تا ۱۵٫۵ ثانیه.

تشخیص‌های پرتکرار در گزارش‌ها:
- JavaScript استفاده‌نشده.
- کار زیاد روی main thread.
- Forced reflow.
- JavaScript قدیمی.
- زمان boot شدن JavaScript.
- Layout shift.
- تحویل/بهینه‌سازی تصویر.

این موارد تعداد رخدادهای audit هستند، نه تعداد باگ‌های مستقل.

### ۶.۴ تفکیک سه Best Practices Failure

- دو مورد مربوط به پاسخ HTTP 504 از تصاویر خارجی S3 بوده‌اند؛ از جمله `buildings-dark.png` و تصویر About. باید دسترس‌پذیری asset خارجی جداگانه بررسی شود.
- یک مورد exception مربوط به React streaming با نشانه `$RS parentNode` در صفحه اصلی انگلیسی بوده است.
- این سه مورد نباید بدون بررسی بیشتر یک علت واحد یا سه نقص قطعی یکسان فرض شوند.

### ۶.۵ نتیجه Accessibility در Lighthouse

- چهار گزارش دارای `link-in-text-block` برای مسیر آموزش جزئیات در دو زبان fa/en و دو device بوده‌اند.
- این مورد با یافته axe در SEO crawl هم‌راستا است.
- هیچ audit دسترس‌پذیری برای سبز کردن CI به‌صورت blanket waive نشده است.

---

## ۷. یافته‌های واقعی کد محصول که جدا از Issue #126 مستند شده‌اند

موارد زیر نتیجه تست/ممیزی محصول هستند، نه خرابی زیرساخت CI. این موارد در سند مستقل [PRODUCT-CODE-FINDINGS-BACKLOG.md](./PRODUCT-CODE-FINDINGS-BACKLOG.md) ثبت شده‌اند و رفع آن‌ها در محدوده صرفاً تستی Issue #126 قرار نمی‌گیرد.

### P1 — ساختار و متادیتای SEO

1. **ساختار H1 نامعتبر:** ۱۳ route pattern در چند زبان H1 صفر، دو یا سه‌تایی دارند.
2. **Open Graph ناقص یا تکراری:** در اجرای مبنا ۷۹ ردیف یافته شامل propertyهای مفقود و تکراری ثبت شده است.
3. **Canonical تکراری:** ۹ locale/route pair دارای دو canonical هستند.
4. **عنوان/توضیحات تکراری:** صفحات دسته‌بندی Articles و News در زبان‌های مختلف metadata یکسان دارند.
5. **Accessibility — scrollable region:** ۱۴ یافته `scrollable-region-focusable` در citizen profile و whitepaper.
6. **Accessibility — لینک در متن:** ۶ یافته `link-in-text-block` در مسیر جزئیات آموزش در axe؛ در Lighthouse نیز در گزارش‌های fa/en تکرار شده است.

### P2 — Performance و Best Practices

7. **افت Performance:** ۵۱ از ۱۲۰ گزارش زیر امتیاز ۰٫۹۵؛ میانگین ۰٫۸۹۷ و حداقل ۰٫۶۲.
8. **تصاویر خارجی S3 با HTTP 504:** دو مورد در Best Practices.
9. **React streaming exception:** خطای `$RS parentNode` در صفحه اصلی انگلیسی.
10. **گلوگاه‌های بارگذاری:** رخدادهای unused JS، main-thread work، forced reflow، legacy JS، JS boot-up و layout shift در گزارش Lighthouse.

### P2/P3 — کیفیت و ایمنی نوع داده در سورس

11. **ESLint: ۱٬۴۱۵ خطا و ۹۴ هشدار در ۲۵۳ فایل src** در اجرای مبنا؛ صفر خطای fatal در parser/config.
12. **`react-hooks/error-boundaries`: ۷۱۶ تشخیص در ۳۲ فایل.** این‌ها ۷۱۶ باگ مستقل نیستند؛ باید بر اساس try/catch محصورکننده deduplicate و بررسی شوند.
13. **`@typescript-eslint/no-explicit-any`: ۶۰۵ تشخیص در ۲۰۸ فایل.** بدهی type-safety است و به‌تنهایی اثبات‌کننده ۶۰۵ خطای runtime نیست.
14. **`react-hooks/set-state-in-effect`: ۵۳ تشخیص در ۳۹ فایل.**
15. **سایر موارد:** ۱۰ immutability، ۸ prefer-const، ۶ static-components، ۵ purity و ۴ refs.
16. **هشدارها:** ۵۹ no-unused-vars، ۳۰ exhaustive-deps، ۴ parser/unknown و ۱ no-img-element در artifact مبنا.

### P2 — وابستگی‌ها

17. در نصب وابستگی‌ها ۸ advisory امنیتی گزارش شده است: ۱ Low، ۵ Moderate، ۱ High و ۱ Critical. پکیج‌های دقیق در این گزارش مشخص نشده‌اند؛ بنابراین باید با `npm audit --json` و بررسی زنجیره وابستگی‌ها تعیین تکلیف شوند. موفقیت Security E2E این مورد را پاک نمی‌کند.

### مواردی که نباید به‌عنوان باگ قطعی محصول گزارش شوند

- ۱۴ ردیف duplicate description مربوط به citizen/referral از fixture آزمایشی مشترک `citizenFixture.customs.about` آمده‌اند؛ این داده به‌تنهایی ثابت نمی‌کند نسخه production نیز همین collision را دارد.
- ۷۱۶ تشخیص error-boundaries و ۶۰۵ تشخیص any به همان تعداد نقص runtime مستقل نیستند.
- دو خطای HTTP 504 تصویر S3 باید از نقص کد داخلی تفکیک شوند.
- ۵۷ توصیه Low در Schema Beacon خطای blocking نیستند.
- نسخه Schema.org بسته offline برابر 30.0 است؛ نباید آن را نسخه 30.1 معرفی کرد.

---

## ۸. وضعیت نهایی نسبت به معیارهای پذیرش Issue #126

| معیار پذیرش | وضعیت | توضیح |
|---|---|---|
| اجرای خودکار CI | انجام شده | workflowها وجود دارند و در اجرای مبنا اجرا شده‌اند |
| TypeScript و Build | پاس | هر دو در اجرای مبنا موفق |
| Lint | مردود | خطاهای سورس محصول گزارش می‌شوند |
| پوشش بیش از ۶۰ صفحه و زبان‌ها | پاس از نظر پوشش | ۳۲۹ URL در ۷ زبان crawl شده‌اند |
| Title/Description | پیاده‌سازی شده | حداکثر ۷۰/۱۶۰؛ حداقل اعمال نمی‌شود؛ duplicateها هنوز وجود دارند |
| Canonical/Heading/OG | پیاده‌سازی شده | یافته‌های محصول وجود دارد؛ gate سبز نیست |
| JSON-LD و Schema | پاس در تست‌های داخلی | ۲۱۰ browser combinations و ۳۶۷ payload offline بدون خطا |
| Google Rich Results رسمی | انجام نشده در CI | باید پس از deploy دستی/از رابط رسمی انجام شود |
| Lighthouse Performance | مردود | ۵۱/۱۲۰ زیر ۰٫۹۵ |
| Lighthouse Accessibility | مردود | auditهای accessibility گزارش شده‌اند |
| Lighthouse Best Practices | مردود | ۳/۱۲۰ زیر ۱٫۰۰ |
| Lighthouse SEO | پاس | ۱۲۰/۱۲۰ امتیاز ۱٫۰۰ |
| FCP < 300ms | هنوز اثبات نشده | gate اضافه شده، ولی اجرای کامل commit جدید لغو شده است |
| TTI < 300ms | انجام نشده | از پیاده‌سازی حذف شده و با متن اولیه Issue اختلاف دارد |
| Fail و گزارش صفحه مشکل‌دار | پیاده‌سازی شده | گزارش‌های CI و artifactها تولید می‌شوند؛ یافته‌ها workflow را قرمز می‌کنند |

### جمع‌بندی پذیرش

از منظر ساخت تست و زیرساخت، بخش عمده خواسته‌ها پیاده‌سازی و در اجرای مبنا اعتبارسنجی شده‌اند. از منظر پذیرش نهایی Issue، نمی‌توان گفت تمام معیارها پاس شده‌اند؛ زیرا Lint، SEO و Lighthouse دارای یافته‌های مسدودکننده‌اند و FCP زیر ۳۰۰ میلی‌ثانیه هنوز روی commit جدید اندازه‌گیری و تأیید نشده است. همچنین TTI در نسخه فعلی gate وجود ندارد، در حالی که در متن اصلی Issue آمده است.

---

## ۹. فایل‌ها و شواهد مرجع

- [متن Issue #126](https://github.com/WORLD-OF-METARANG/web-nextjs/issues/126)
- [Isolated Test Suite #49500855856](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500855856)
- [Lighthouse #49500856159](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500856159)
- [ESLint artifact](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500855856/artifacts/16860439586)
- [Lighthouse reports artifact](https://github.com/WORLD-OF-METARANG/web-nextjs/actions/runs/49500856159/artifacts/16863890510)
- [گزارش تفصیلی یافته‌های CI](./ISSUE-126-VALIDATION-RESULTS.md)
- [گزارش مستقل مشکلات کد محصول به‌جز Lighthouse](./PRODUCT-CODE-FINDINGS-NON-LIGHTHOUSE.fa.md)
- [Backlog قبلی یافته‌ها (شامل سوابق Lighthouse)](./PRODUCT-CODE-FINDINGS-BACKLOG.md)
- [راهنمای اجرای تست‌ها](./TESTING.md)
- [راهنمای اعتبارسنجی Google و JSON-LD](./JSON-LD-GOOGLE-VALIDATION.md)

## ۱۰. مرزبندی تحویل

Issue #126 یک Issue آرشیوشده/بسته‌شده با reason برابر `not_planned` است. PR #219 نیز طبق بررسی قبلی به `staging` هدف‌گذاری شده و مجموعه تغییرات آن صرفاً تستی نیست؛ تغییرات schema محصول، Lighthouse و remediation مربوط به lint را نیز در بر می‌گیرد و mergeability آن مشکل داشته است. بنابراین این گزارش به‌تنهایی به معنی تأیید PR یا مجوز ادغام آن نیست.

**نتیجه قابل ارائه:** تست‌ها و ابزارهای گزارش‌گیری عمدتاً پیاده‌سازی شده‌اند و در اجرای مبنا شواهد کافی از کارکرد زیرساخت وجود دارد. تست‌ها مشکلات واقعی کد محصول را آشکار کرده‌اند؛ این مشکلات به‌صورت جداگانه در backlog مستند شده‌اند تا پس از تحویل محدوده تست، در تسک‌های اصلاح محصول پیگیری شوند. با این حال، کیفیت محصول در همه Gateها قبول نشده و نباید وضعیت را «تمام تست‌ها سبز و Issue کاملاً منطبق» اعلام کرد.
