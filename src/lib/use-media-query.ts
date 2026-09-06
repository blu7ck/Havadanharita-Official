"use client";

import { useSyncExternalStore } from "react";

/**
 * Ekran sorgusu - render sirasinda guvenli okuma.
 *
 * `useEffect` + state ile yazilsa ilk render'da her zaman "eslesmiyor"
 * donup bir kare sonra duzelirdi; agir bir agaci (WebGL sahnesi) bu
 * sekilde monte edip hemen sokmek gereksiz is demek. `useSyncExternalStore`
 * sunucu anlik goruntusunu ayri veriyor, dolayisiyla hidrasyon uyusmazligi
 * da olusmuyor.
 *
 * Sunucu anlik goruntusu bilincli olarak `false`: sunucuda ekran genisligi
 * bilinmiyor ve statik HTML'e MOBIL surum basiliyor (bkz. LandingClient).
 * Arama motorlari mobil oncelikli tarama yaptigi icin dogru varsayilan bu.
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", onChange);
      return () => m.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/** Sinematik acilis sahnesinin calistigi esik.
    Altinda (telefon + tablet) duz kurumsal sayfa gosteriliyor ve WebGL
    hic yuklenmiyor. Tailwind'in `lg` kirilimiyla ayni deger - CSS ile
    JS ayni sinirdan bolunmeli. */
export const CINEMATIC_QUERY = "(min-width: 1024px)";
