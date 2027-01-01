import { cache } from "react";
import {
  getTranslation,
  getMainFile,
  getSingleLevel,
  getLevelTabs,
} from "@/components/utils/actions";

export {
  STATIC_ROUTE_NAMES,
  TAB_TITLE_MAP,
  getLevelMeta,
} from "../../lib/seo/level-routes";

// فقط آرگومان‌های primitive تا cache() درست کار کند
export const getLangData = cache(async (lang: string) => getTranslation(lang));

export const getMainData = cache(async (lang: string) =>
  getMainFile(await getLangData(lang))
);

export const getLevelData = cache(async (levelId: number) =>
  getSingleLevel(levelId)
);

export const getTabData = cache(
  async (lang: string, levelName: string, tabs: string, levelId: number) =>
    getLevelTabs({ lang, levelName, tabs }, levelId)
);
