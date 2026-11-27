/**
 * Public Supabase client config.
 * Publishable keys are meant for browsers; kept as defaults so every device
 * hits the same project when env vars are not injected at build time.
 */
export const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://ernbfhuwzmgwncuosjrw.supabase.co";

export const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_m0LH5tDx48FhOSI_D7ukLw_gqZykhd2";

export function assertSupabaseEnv() {
  if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    );
  }
}
