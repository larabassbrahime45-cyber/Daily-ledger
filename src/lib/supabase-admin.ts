import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { normalizeSupabaseUrl } from "@/lib/supabase-url";

let cached: SupabaseClient | null = null;
let cachedKey = "";

/** Server-only Supabase client using the secret key (never import from client components). */
export function getSupabaseAdmin(): SupabaseClient {
  const url = normalizeSupabaseUrl(process.env.SUPABASE_URL ?? "");
  const key = process.env.SUPABASE_SECRET_KEY?.trim() ?? "";

  if (!url || !key) {
    throw new Error("Supabase server credentials are not configured");
  }

  const cacheKey = `${url}::${key}`;
  if (!cached || cachedKey !== cacheKey) {
    cached = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    cachedKey = cacheKey;
  }
  return cached;
}

export function hasSupabaseAdminConfig() {
  return Boolean(
    normalizeSupabaseUrl(process.env.SUPABASE_URL ?? "") &&
      process.env.SUPABASE_SECRET_KEY?.trim(),
  );
}
