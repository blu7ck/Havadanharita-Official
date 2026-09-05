import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/**
 * Oturumsuz okuma istemcisi.
 *
 * Cerez OKUMUYOR - bu bilincli. Onbellege alinan fonksiyonlarin icinde
 * (unstable_cache) cerez/baslik okumak desteklenmiyor; ayrica site
 * icerigi zaten herkese acik veri. Oturum gerektiren her sey
 * lib/supabase/server.ts uzerinden gidiyor.
 */
export function createPublicClient() {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
