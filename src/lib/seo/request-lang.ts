import { cache } from "react";

/**
 * not-found.tsx receives no params. The [lang] layout records the language here
 * (per request) so the 404 page can be shown in the same language.
 */
export const requestLang = cache(() => ({ value: "fa" }));
