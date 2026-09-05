/**
 * Supabase baglanti bilgileri tek yerden okunuyor.
 *
 * Anahtarlar YOKKEN de site calisiyor: icerik katmani o durumda
 * src/data altindaki dosyalara dusuyor (bkz. lib/content/services.ts).
 * Boylece Supabase kurulumu tamamlanmadan da gelistirme ve build
 * kesintiye ugramiyor.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

/** Supabase panelindeki "anon" / "publishable" anahtar. Tarayiciya cikar,
    gizli degildir - veriyi RLS kurallari koruyor, anahtar degil. */
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
