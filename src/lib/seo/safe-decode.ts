/**
 * Dynamic route params and pathnames arrive percent-encoded, while slugs are
 * stored as plain text (links are built with encodeURIComponent). Decode once.
 */
export function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
