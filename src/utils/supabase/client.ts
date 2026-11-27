import { createBrowserClient } from "@supabase/ssr";
import { supabasePublishableKey, supabaseUrl } from "@/utils/supabase/env";

export const createClient = () =>
  createBrowserClient(supabaseUrl, supabasePublishableKey);
