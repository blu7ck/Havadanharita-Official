"use client";

import { useEffect, useRef } from "react";
import { sampleCamera } from "@/lib/timeline";
import { viewport, clamp } from "@/lib/viewport-state";

/**
 * Ucus telemetrisi.
 *
 * Solda irtifa seridi: isaretci scroll ile serit boyunca asagi kayiyor ve
 * metre degerini yaninda tasiyor. Sagda ziyaretcinin kendi koordinati.
 *
 * Sahnenin 3B olcegi sanatsal (kure yaricapi 100 birim); gosterilen irtifa
 * anlatiya gore logaritmik olarak eslenıyor - atmosfer sinirinda ~100 km,
 * Canakkale yakin planinda ~1 km. Boylece sayilar hem inandirici hem de
 * inisin hizini okunur kiliyor.
 */

const R_TOP = 175;
const R_BOTTOM = 107;
const ALT_TOP_KM = 100;
const ALT_BOTTOM_KM = 1.2;

/** Serit yuksekligi (px) - isaretcinin kayacagi mesafe. */
const TRACK_HEIGHT = 260;

function altitudeKm(radius: number) {
  const t = clamp((radius - R_BOTTOM) / (R_TOP - R_BOTTOM));
  return ALT_BOTTOM_KM * Math.pow(ALT_TOP_KM / ALT_BOTTOM_KM, t);
}

function formatAltitude(km: number) {
  return km >= 1 ? `${km.toFixed(km >= 10 ? 0 : 1)} km` : `${Math.round(km * 1000)} m`;
}

/** Ondalik dereceyi derece-dakika olarak yazar: 40° 09' K */
function formatCoord(value: number, positive: string, negative: string) {
  const hemisphere = value >= 0 ? positive : negative;
  const abs = Math.abs(value);
  const deg = Math.floor(abs);
  const min = Math.floor((abs - deg) * 60);
  return `${deg}° ${String(min).padStart(2, "0")}' ${hemisphere}`;
}

export function FlightHud() {
  const markerRef = useRef<HTMLDivElement>(null);
  const altRef = useRef<HTMLSpanElement>(null);
  const latRef = useRef<HTMLSpanElement>(null);
  const lonRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;

    const tick = () => {
      const p = viewport.scrollEased;
      const km = altitudeKm(sampleCamera(p).radius);

      const k = sampleCamera(p);
      if (altRef.current) altRef.current.textContent = formatAltitude(km);
      if (latRef.current) latRef.current.textContent = formatCoord(k.lat, "K", "G");
      if (lonRef.current) lonRef.current.textContent = formatCoord(k.lon, "D", "B");

      if (markerRef.current) {
        /* Isaretcinin serit uzerindeki yeri irtifanin logaritmasiyla
           orantili: ustte 100 km, altta zemin. Yuzde yerine piksel
           kullaniliyor - yuzde, sifir yukseklikli bir kapsayicida
           hicbir hareket uretmiyordu. */
        const t = clamp(Math.log(km / ALT_BOTTOM_KM) / Math.log(ALT_TOP_KM / ALT_BOTTOM_KM));
        markerRef.current.style.transform = `translateY(${((1 - t) * TRACK_HEIGHT).toFixed(1)}px)`;
      }

      if (hintRef.current) hintRef.current.style.opacity = String(clamp(1 - p / 0.03));
      if (shellRef.current) shellRef.current.style.opacity = String(0.001 + clamp((p - 0.008) / 0.02) * 0.999);

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <div
        ref={shellRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none fixed inset-0 z-40 hidden md:block"
      >
        {/* Sol: irtifa seridi - isaretci degerini yaninda tasiyarak kayar */}
        <div className="absolute left-8 top-1/2 -translate-y-1/2">
          <div className="relative w-px bg-ash" style={{ height: TRACK_HEIGHT }}>
            {[0, 0.25, 0.5, 0.75, 1].map((t) => (
              <span key={t} className="absolute left-0 h-px w-2 bg-steel" style={{ top: `${t * 100}%` }} />
            ))}

            <div ref={markerRef} className="absolute left-0 top-0 will-change-transform">
              <span className="absolute -left-[3.5px] -top-[3.5px] block h-[7px] w-[7px] rotate-45 bg-brand" />
              <span className="telemetry absolute left-3.5 -top-2 whitespace-nowrap text-brand">
                <span ref={altRef}>100 km</span>
              </span>
            </div>
          </div>
        </div>

        {/* Sag: kameranin baktigi koordinat.
            Ziyaretcinin konumu denendi ve birakildi: Turkiye tek zaman
            diliminde oldugu icin zaman diliminden sehir cikarilamiyor,
            Izmir'deki bir ziyaretciye Istanbul yaziyordu. Kameranin
            koordinati hem dogru hem de telemetrinin dogal icerigi. */}
        <div className="absolute right-8 top-1/2 -translate-y-1/2 text-right">
          <span className="telemetry block text-mist">
            <span ref={latRef}>39° 00&apos; K</span>
          </span>
          <span className="telemetry block text-mist">
            <span ref={lonRef}>35° 12&apos; D</span>
          </span>
        </div>
      </div>

      {/* Kaydirma ipucu */}
      <div
        ref={hintRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-8 z-40 flex flex-col items-center gap-2"
      >
        <span className="tech-label">Kaydırın</span>
        <span className="relative block h-9 w-px overflow-hidden bg-ash">
          <span className="absolute inset-x-0 top-0 block h-3 animate-[hud-drop_1.8s_ease-in-out_infinite] bg-brand" />
        </span>
      </div>
    </>
  );
}
