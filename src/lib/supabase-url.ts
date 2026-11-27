/** Normalize project URL — accept paste variants like .../rest/v1/ from the dashboard. */
export function normalizeSupabaseUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    return `${url.protocol}//${url.host}`;
  } catch {
    return trimmed.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
  }
}

export function projectRefFromSupabaseUrl(raw: string): string {
  const base = normalizeSupabaseUrl(raw);
  try {
    return new URL(base).hostname.split(".")[0] ?? "";
  } catch {
    return "";
  }
}
