/** Public Supabase config (safe for the browser). Prefers env, with project fallbacks. */
export const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  "https://ernbfhuwzmgwncuosjrw.supabase.co";

export const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  "sb_publishable_m0LH5tDx48FhOSI_D7ukLw_gqZykhd2";
