/**
 * True when a Supabase query failed, as opposed to succeeding with no row.
 * PGRST116 is what `.single()` reports for "no rows".
 */
export function isDataUnavailable(error: { code?: string } | null | undefined): boolean {
  return Boolean(error) && error?.code !== "PGRST116";
}
