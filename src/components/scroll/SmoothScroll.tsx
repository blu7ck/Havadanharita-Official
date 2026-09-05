"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/**
 * Ic sayfalarin yumusatilmis scroll'u.
 *
 * Acilis sayfasi bunu kullanmaz - orada scroll yok, sahne adimlayici var
 * (bkz. SceneStepper). Burada amac yalnizca uzun icerik sayfalarinda
 * markanin sakin hareket dilini korumak.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    let raf = 0;
    const tick = (now: number) => {
      lenis.raf(now);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  return null;
}
