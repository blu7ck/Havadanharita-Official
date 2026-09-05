import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/**
 * Oturumlu sunucu istemcisi - yonetim paneli ve sunucu eylemleri icin.
 *
 * Her istek icin YENIDEN olusturulmali; istemci paylasmak bir kullanicinin
 * oturumunun baskasina sizmasi demek.
 */
export async function createSessionClient() {
  const store = await cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          /* Sunucu bileseninden cerez yazilamaz. Oturum tazeleme isini
             proxy.ts ustleniyor; burada sessizce gecmek dogru davranis. */
        }
      },
    },
  });
}
