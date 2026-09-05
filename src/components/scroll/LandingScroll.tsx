"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { viewport, damp, clamp } from "@/lib/viewport-state";

/**
 * Acilis sayfasinin scroll'u.
 *
 * Inis surekli: kamera kaydirdikca akiyor, sahneler arasi ani gecis yok.
 * Denenip birakilan yaklasim, her kaydirma hareketinin dogrudan bir
 * sonraki sahneye atlamasiydi - efor azaliyordu ama inisin etkisi de
 * kayboluyordu; sinematik his tam olarak hareketin sureklıliginden
 * geliyor.
 *
 * Efor sorunu bunun yerine iki yerden cozuldu: toplam mesafe kisa
 * (bkz. LandingClient) ve tekerlek carpani yuksek. Boylece dort sahne
 * birkac rahat hareketle geziliyor ama akis kesilmiyor.
 */
export function LandingScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scrollLimit = () => document.documentElement.scrollHeight - window.innerHeight;
    const readProgress = () => {
      const max = scrollLimit();
      viewport.scroll = max > 0 ? clamp(window.scrollY / max) : 0;
    };

    let lenis: Lenis | null = null;
    let onKey: ((e: KeyboardEvent) => void) | null = null;

    if (!reduced) {
      lenis = new Lenis({
        lerp: 0.075,
        wheelMultiplier: 1.35,
        touchMultiplier: 2,
      });

      /**
       * Lenis tekerlek ve dokunmayi kendi yonetiyor ama klavyeyi yakalamiyor:
       * End / PageDown tarayicinin scroll'unu aninda tasiyor, Lenis ise kendi
       * ic degerini surmeye devam edip sayfayi geri cekiyor ve sahne
       * olculerinde takilip kaliyor. Bu yuzden klavye acikca devrediliyor.
       */
      onKey = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement | null;
        if (target?.closest("input, textarea, select, [contenteditable]")) return;
        if (e.metaKey || e.ctrlKey || e.altKey) return;

        const max = scrollLimit();
        if (max <= 0) return;
        const page = window.innerHeight * 0.85;
        const current = window.scrollY;
        let to: number | null = null;

        switch (e.key) {
          case "End": to = max; break;
          case "Home": to = 0; break;
          case "PageDown": to = current + page; break;
          case "PageUp": to = current - page; break;
          case "ArrowDown": to = current + 140; break;
          case "ArrowUp": to = current - 140; break;
          case " ": to = current + (e.shiftKey ? -page : page); break;
          default: return;
        }

        e.preventDefault();
        lenis?.scrollTo(Math.min(max, Math.max(0, to)), { duration: 0.7 });
      };
      window.addEventListener("keydown", onKey);
    }

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 20);
      last = now;

      lenis?.raf(now);
      readProgress();
      /* Kameranin takip ettigi deger ayrica yumusatilir: Lenis'in
         birakabilecegi kucuk sicramalar 75 birimlik yukseklik farkina
         donusmesin. */
      viewport.scrollEased = reduced
        ? viewport.scroll
        : damp(viewport.scrollEased, viewport.scroll, 6, dt);

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    readProgress();
    viewport.scrollEased = viewport.scroll;

    return () => {
      cancelAnimationFrame(raf);
      if (onKey) window.removeEventListener("keydown", onKey);
      lenis?.destroy();
    };
  }, []);

  return null;
}
