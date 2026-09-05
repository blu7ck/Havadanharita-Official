"use client";

import { useEffect, useRef } from "react";
import { beatOpacity } from "@/lib/timeline";
import { viewport } from "@/lib/viewport-state";

/**
 * Bir anlati katmani: sahnenin belirli bir araliginda acilip kapanan metin.
 *
 * Katmanlar sayfa akisinda gercek `<section>` olarak duruyor - icerik
 * DOM'da, arama motoru ve ekran okuyucu icin okunabilir. Gorunurluk her
 * karede scroll'a gore ayarlaniyor; bunu React state yerine dogrudan
 * style'a yazmak render dongusunu tamamen disarida birakiyor.
 */
export function BeatLayer({
  beat,
  children,
  className = "",
  fade = 0.045,
  /** Katman kapaliyken klavye ile icine girilmesini engelle */
  gateFocus = true,
}: {
  beat: readonly [number, number];
  children: React.ReactNode;
  className?: string;
  fade?: number;
  gateFocus?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let wasOpen: boolean | null = null;

    const tick = () => {
      const el = ref.current;
      if (el) {
        const o = beatOpacity(viewport.scrollEased, beat, fade);
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - o) * 22).toFixed(2)}px, 0)`;

        const open = o > 0.45;
        if (open !== wasOpen) {
          wasOpen = open;
          /* Isaretcinin gecisi CSS'te yonetiliyor (.beat-layer): katman
             seffaf kalir, yalnizca link/buton gibi ogeler tiklamayi alir.
             Burada sadece klavye ve ekran okuyucu erisimi kapatiliyor. */
          if (gateFocus) el.inert = !open;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [beat, fade, gateFocus]);

  /* Katmanlar ust uste sabit duruyor, scroll alanini ayri bir bosluk
     saglıyor. Sticky ile hizalama denendiginde her katman fazladan bir
     ekran yuksekligi istedigi icin beat araliklari sahneden kayiyordu. */
  return (
    <div
      ref={ref}
      style={{ opacity: 0, willChange: "opacity, transform" }}
      className={`beat-layer absolute inset-0 flex w-full items-center ${className}`}
    >
      {children}
    </div>
  );
}
