// assets/supabase-client.js
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export const SUPABASE_URL = "https://ljuetwomngxazscnuysb.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_mOZEiOZ6uSuVXEUt9gk9RA_ZTJwxZHg";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
