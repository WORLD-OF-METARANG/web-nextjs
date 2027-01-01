/** "v1.0.1", "V 1.0.1" and "۱.۰.۱" name the same version. */
function normalizeVersion(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/^v\s*/, "");
}

export function matchesVersion(version: unknown, slug: string): boolean {
  const value = String(version ?? "").trim();
  const wanted = slug.trim();
  return (
    value === wanted ||
    encodeURIComponent(value) === wanted ||
    normalizeVersion(value) === normalizeVersion(wanted)
  );
}
