# کارهای باقی‌مانده‌ی سئو و سرچ کنسول

وضعیت کامل و جدیدتر در `SEO-REMEDIATION.fa.md` است.

وضعیت در ۲۰۲۶-۱۲-۳۰. برنچ: `fix/gsc-404-crawl-clean`. بررسی‌ها روی build محلی با داده‌ی آزمایشی انجام شده و اثبات Production نیست.

## ۱. منشأ آدرس‌های `.html`

`/about.html`، `/contact.html`، `/home-news.html` و `/home-blogs.html` صفحه ندارند: خود آدرس 301 می‌شود و زیرمسیرهایشان 410. محل لینک‌دهنده هنوز پیدا نشده است.

روی سرور بررسی شود:

```bash
zgrep -rlE '(home-news|home-blogs|about|contact)\.html' /opt/metarang/sitemaps
for p in fa en fa/news fa/articles fa/about; do
  echo "== $p"; curl -s https://metarang.com/$p | grep -oE '[^"]*(home-news|home-blogs|about|contact)\.html' | sort -u
done
```

- لاگ وب‌سرور: مقدار Referer درخواست‌های این آدرس‌ها.
- دیتابیس: `select * from public.news n where n::text ~ '(home-news|home-blogs|about|contact)\.html';`
- سرچ کنسول: URL Inspection برای `/home-news.html` و بخش Discovery.

## ۲. Sitemap ویدیوها (ریپوی `core-microservices`)

`services/sitemap-generator-service/internal/sitemap/builder.go` (تابع `VideoURLs`) آدرس `/{lang}/education/watch/{slug}` می‌سازد که در فرانت صفحه ندارد. آدرس درست: `/{lang}/education/category/{category}/{subcategory}/{slug}`. باید در برنچ جدا و همراه تست اصلاح شود. در این برنچ فقط آدرس قدیمی به صفحه‌ی درست هدایت می‌شود.

## ۳. Hreflang (سند مادر SEO-08 / W-018)

- صفحات ثابت مثل `/about`، `/whitepaper`، `/articles` و `/education` هیچ alternate ندارند.
- صفحه‌ی اصلی، `/citizens`، `/calendar` و `/enamad` فقط fa و en دارند؛ نسخه‌ی زبان‌های دیگر خودش را در فهرست ندارد.
- `/versions` فقط زبان همان صفحه را اعلام می‌کند.
- طبق سند، صفحات ثابت باید همه‌ی زبان‌های فعال API را داشته باشند. پیش از تغییر، فهرست زبان‌ها روی API واقعی تأیید و کامل بودن ترجمه‌ی هر صفحه بررسی شود.
- این مورد خطای 404 نیست.

## ۴. کدهای پاسخ ۴۰۴ و ۵۰۳ (انجام شد؛ روی staging تأیید شود)

`src/proxy.ts` (نام جدید `middleware.ts`) پیش از رندر، کد پاسخ صفحه‌های محتوایی را تعیین می‌کند. منطق آن در `src/lib/seo/route-status.ts` است.

| وضعیت | کد | رفتار گوگل |
|---|---|---|
| محتوا وجود دارد | 200 | ایندکس می‌کند |
| بک‌اند صریحاً می‌گوید نیست | 404 | از ایندکس حذف می‌کند |
| بک‌اند خطا دارد (5xx یا قطع) | 503 همراه `Retry-After: 300` | خزش را موقتاً کم می‌کند و صفحه را نگه می‌دارد؛ قطعی طولانی باعث حذف می‌شود |
| بررسی بیش از ۳ ثانیه طول بکشد یا 429 بگیرد | دخالتی نمی‌شود | - |

با تغییر منطق دریافت داده در هر صفحه، `route-status.ts` هم باید تغییر کند.

بررسی روی staging پیش از انتشار:

```bash
for p in <خبر-با-اسلاگ-فارسی> <یک-نسخه-واقعی> <یک-شهروند-واقعی> fa/citizens/hm-0000000 fa/news/categories/rang/nope; do
  curl -s -o /dev/null -w "%{http_code} $p\n" -H 'Accept: text/html' "https://<staging>/$p"
done
```

- **ریت‌لیمیت:** در `core-microservices/k8s/kong/kong-config.yaml` مسیر `/api/citizen` سقف ۶۰ درخواست در دقیقه و ۱۰۰۰ در ساعت دارد. بررسی شود درخواست‌های سرور Next از Kong می‌گذرند یا نه؛ اگر بله، IP سرور استثنا یا سقف آن بالا برده شود. نتیجه‌ی بررسی Proxy ۶۰ ثانیه نگه داشته می‌شود.
- nginx یا CDN نباید صفحه‌ی 404/503 برنامه را با صفحه‌ی خودش جایگزین یا 503 را کش کند.
- بار اضافه‌ی بک‌اند و زمان پاسخ اول صفحه‌های محتوایی پایش شود: هر درخواست سند ۱ تا ۲ درخواست بررسی اضافه دارد (نسخه‌ها تا ۲۰ صفحه).

## ۵. پیش و پس از انتشار

- `scripts/seo/replay-gsc-urls.py` روی staging اجرا و چند مقصد ریدایرکت خبر و ویدیو دستی بررسی شود.
- ریدایرکت www و http در DNS یا proxy.
- `X-Robots-Tag: noindex` برای api و dev-api و noindex برای dev-nextjs.
- برای دسته‌های دیگر سرچ کنسول، خروجی جداگانه لازم است.
- صفحه‌ی `/articles` و بخش مقالات صفحه‌ی اصلی: مطمئن شوید Supabase واقعی مقاله برمی‌گرداند (مقاله‌ی نمونه حذف شده است).

## ۶. محدودیت‌های صفحه‌ی ۴۰۴ و ۵۰۳

- متن فقط فارسی و انگلیسی است؛ زبان‌های دیگر انگلیسی می‌بینند.
- متن صفحه‌ی ۴۰۴ با JavaScript رندر می‌شود (رفتار Next.js)؛ کد پاسخ و noindex در پاسخ سرور هست.
- ۴۰۴ صفحه‌های محتوایی کادر جستجو ندارد.
- مسیر خبر با پیشوند نامعتبر متن ساده‌ی `Not Found` برمی‌گرداند.
- صفحه‌های ثابت و فهرست‌ها (خانه، `/citizens`، `/education`) هنگام قطعی بک‌اند 200 می‌مانند.
- تصویرهای `rafiki-503.png` و `rafiki-dark-503.png` از تصویر ۴۰۴ ساخته شده‌اند (فقط عدد عوض شده) و باید طراح تأیید کند.
