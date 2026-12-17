# `src/features/ep-next-qa-00` — مستندات ماژول مهندسی متارنگ | MetaRang Module Documentation

<!-- METARANG-TASK:EP-NEXT-QA-00:START -->
## 📦 مشخصات معماری و اجرایی تسک `EP-NEXT-QA-00` | Task Module Specification

- **عنوان تسک / Title:** [EP-NEXT-QA-00] اپیک استقرار ایجنت هوشمند Jules، خط لوله جامع CI/CD، خودکارسازی تست‌های QA/SEO/Security و همگام‌سازی کشینگ و PPR در web-nextjs | رزومه بین الملل متن باز
- **ایشوی مرجع در مرکز فرماندهی / Master Hub Issue:** [WORLD-OF-METARANG/task-hub#47](https://github.com/WORLD-OF-METARANG/task-hub/issues/47)
- **مخزن فعلی / Current Repository:** `WORLD-OF-METARANG/web-nextjs`
- **مخازن همکار در این تسک / Participating Repositories:** `web-nextjs`
- **مسیر ماژول / Target Directory:** `src/features/ep-next-qa-00/`
- **علت معماری ایجاد این دایرکتوری / Architectural Rationale:**  
  ایزوله‌سازی ماژول رابط کاربری در معماری Feature-Sliced فرانت‌اند و اتصال تمیز به `@world-of-metarang/shared-sdk` بدون آلودگی کامپوننت‌های سراسری.

### الزامات قطعی و معیارهای پذیرش (`Mandatory Spec`)
<!-- METARANG-HUB-META {"task_uid":"EP-NEXT-QA-00","epic_uid":"EP-NEXT-QA-00","target_repo":"web-nextjs","shared_repos":"WORLD-OF-METARANG/ci-actions, WORLD-OF-METARANG/core-microservices, WORLD-OF-METARANG/i18n-engine","fanout_mode":"SINGLE_REPO","domain":"nextjs","tier":"L4-architect","base_score":2000,"template_version":"v2.3.0","sla_due":"","depends_on":""} -->

| شناسه تسک | مخزن مقصد | سطح علمی | امتیاز پایه (`S_task`) | نسخه تمپلیت | مهلت SLA |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `EP-NEXT-QA-00` | `web-nextjs` | `L4-architect` | **2000** | `v2.3.0` | - |

### شناسه اپیک مادر (Epic UID) [Mandatory]
EP-NEXT-QA-00

### مخازن مشترک همکار (Shared / Peer Repositories) [Optional]
web-nextjs, ci-actions, core-microservices, i18n-engine

### معماری یکپارچه، مخازن درگیر و زنجیره

### چک‌لیست مراحل اجرا و ارزیابی (`review:stage`)
- [ ] **Stage 1:** پیاده‌سازی اسکلت ماژول و اتصال به تایپ‌ها/قراردادهای استاندارد (`shared-contracts` / `shared-sdk`)
- [ ] **Stage 2:** تکمیل منطق اصلی، پوشش تست‌های خودکار و درخواست داوری میانی با برچسب `review:stage`
- [ ] **Stage 3:** پاس شدن ۱۰۰٪ گیت‌های امنیتی `ci-actions@v2` و تایید نهایی **Gemini 3.8 AI Spec Hard Gate**
<!-- METARANG-TASK:EP-NEXT-QA-00:END -->
