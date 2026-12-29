# کارهای باقی‌مانده‌ی سئو و سرچ کنسول

وضعیت در ۲۰۲۶-۱۲-۲۹. برنچ: `fix/gsc-404-crawl-clean`. بررسی‌ها روی build محلی با داده‌ی آزمایشی انجام شده و اثبات Production نیست.

## ۱. منشأ آدرس‌های `.html`

`/about.html`، `/contact.html`، `/home-news.html` و `/home-blogs.html` صفحه و ریدایرکت ندارند و 404 می‌دهند. محل لینک‌دهنده هنوز پیدا نشده است.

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

## ۴. Soft 404 (تصمیم لازم است)

خبر، مقاله، ویدیو، شهروند، دسته‌ی آموزش، سطح و نسخه‌ی ناموجود صفحه‌ی «پیدا نشد» با noindex نشان می‌دهد، ولی کد پاسخ 200 است. رفع آن نیازمند حذف لودر تمام‌صفحه و اسکلت ویدیو است.

## ۵. پیش و پس از انتشار

- `scripts/seo/replay-gsc-urls.py` روی staging اجرا و چند مقصد ریدایرکت خبر و ویدیو دستی بررسی شود.
- ریدایرکت www و http در DNS یا proxy.
- `X-Robots-Tag: noindex` برای api و dev-api و noindex برای dev-nextjs.
- برای دسته‌های دیگر سرچ کنسول، خروجی جداگانه لازم است.
- صفحه‌ی `/articles` و بخش مقالات صفحه‌ی اصلی: مطمئن شوید Supabase واقعی مقاله برمی‌گرداند (مقاله‌ی نمونه حذف شده است).

## ۶. محدودیت‌های صفحه‌ی ۴۰۴

- متن ۴۰۴ فقط فارسی و انگلیسی است؛ زبان‌های دیگر انگلیسی می‌بینند.
- برای بخش زبان نامعتبر (مثل `/about.html`) پاسخ 404 است، ولی محتوای صفحه فقط با JavaScript رندر می‌شود.
- مسیر خبر با پیشوند نامعتبر در middleware متن ساده‌ی `Not Found` برمی‌گرداند.
