# ثبت آدرس‌های قدیمی

منبع: خروجی ۴۰۴ گزارش Google Search Console (۲۳ دسامبر ۲۰۲۶، ۱۰۹۹ نمونه).

## ۱. حذف‌شده و بدون جایگزین: ۴۱۰

فهرست در `src/lib/seo/legacy-urls.ts` است (همراه همه‌ی زیرمسیرها). ۷۲ نمونه در گزارش.

| آدرس | پاسخ |
|---|---|
| `/about.html` | 301 به `/fa/about` |
| `/about.html/...` (هر زیرمسیر) | 410 |
| `/contact.html` | 301 به `/fa/contact` |
| `/contact.html/...` (هر زیرمسیر) | 410 |
| `/home-blogs.html` | 301 به `/fa/articles` |
| `/home-blogs.html/...` (هر زیرمسیر) | 410 |
| `/home-news.html` | 301 به `/fa/news` |
| `/home-news.html/...` (هر زیرمسیر) | 410 |

افزودن آدرس تازه: هم در این فهرست و هم در `matcher` فایل `src/proxy.ts`.

## ۲. جابه‌جاشده: ریدایرکت دائمی

| آدرس قدیمی | مقصد | محل |
|---|---|---|
| `/{lang}/education/watch/{slug}` | آدرس فعلی همان ویدیو (301) | `education/watch/[videoId]/route.ts` |
| `/{lang}/education/category/{c}/{s}/video/{id}` | آدرس فعلی همان ویدیو (301) | `education/category/[category]/[subcategory]/video/[videoId]/route.ts` |
| `/{lang}/news/{slug}` | آدرس خبر در دسته‌ی خودش (301) | `news/[slug]` |
| `/{lang}/version` و `/{lang}/version/Vx.y.z` | `/{lang}/versions…` | `next.config` |
| `/{lang}/citizen…`، `wallet-history`، `features-summary` | صفحه‌ی شهروند | `next.config` |

ویدیو یا خبری که دیگر وجود ندارد 404 می‌گیرد و خطای موقت بک‌اند 503.

## ۳. مشکل باز در بک‌اند: سایت‌مپ ویدیو

- **محل:** ریپوی `core-microservices`، فایل `services/sitemap-generator-service/internal/sitemap/builder.go`، تابع `VideoURLs` (خط ۱۸۵).
- **مشکل:** سایت‌مپ برای هر ویدیو آدرس قدیمی `/{lang}/education/watch/{slug}` می‌سازد. گوگل از این راه آدرس قدیمی را دوباره کشف می‌کند.
- **اثر فعلی:** فرانت آن را 301 می‌کند، پس خطای 404 نمی‌سازد؛ ولی در Search Console به‌صورت «صفحه دارای ریدایرکت» دیده می‌شود.
- **اصلاح پیشنهادی:** ساخت آدرس نهایی `/{lang}/education/category/{category}/{subcategory}/{slug}`. تابع به اسلاگ دسته و زیردسته‌ی ویدیو نیاز دارد.
- **وضعیت:** در بک‌اند تغییری داده نشده است.
