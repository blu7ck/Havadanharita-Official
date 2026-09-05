"use client";

import Image from "next/image";
import Link from "next/link";
import { LogoStacked } from "@/components/brand/Logo";
import { featuredPartners, PARTNER_SLOT_COUNT } from "@/data/partners";
import { BeatLayer } from "./BeatLayer";
import { BEATS } from "@/lib/timeline";

/**
 * Acilis: atmosfer sinirinda karsilama.
 * Logo, tek cumlelik konumlandirma ve referans seridi. Navbar bu katmanin
 * uzerinde ayri duruyor (sabit konumlu) - bu yuzden ortada bosluk birakildi.
 */

/* Serit veriden besleniyor (bkz. data/partners.ts): hangi kurumun burada
   gosterilecegi admin panelden secilecek. Logolar referans sayfasindaki
   kendi bolumlerine baglaniyor - ziyaretci seritten tum bilgiye ulasiyor. */
const emptySlots = Math.max(0, PARTNER_SLOT_COUNT - featuredPartners.length);

export function HeroBeat() {
  return (
    <BeatLayer beat={BEATS.atmosphere} className="justify-center">
      {/* Dikey yerlesim navbara gore kuruldu: navbar 60svh'de duruyor,
          bu yuzden logo blogu ust yariya sikistirildi ve referans seridi
          alt bantta - ikisi de navbarin uzerine binmiyor. */}
      <div className="flex h-svh w-full flex-col items-center px-6">
        <div className="flex flex-col items-center pt-[11svh] text-center">
          <span className="tech-label mb-5 block">İnsansız hava aracı ile haritalama</span>

          <LogoStacked className="w-[min(19rem,50vw)]" />

          <p className="text-balance mt-6 max-w-[32rem] text-[0.9375rem] leading-relaxed text-smoke">
            Fotogrametri, LiDAR lazer tarama ve 3B modelleme ile
            <span className="text-mist"> santimetre hassasiyetinde </span>
            coğrafi veri üretiyoruz.
          </p>
        </div>

        <div className="mt-auto w-full max-w-4xl shrink-0 pb-[13svh]">
          <div className="mb-3 flex items-baseline gap-4">
            <h2 className="tech-label whitespace-nowrap text-paper">Birlikte çalıştığımız kurumlar</h2>
            <span className="h-px flex-1 bg-ash" />
            <Link
              href="/referanslar"
              data-lidar-target
              className="whitespace-nowrap text-[0.8125rem] text-smoke transition-colors hover:text-brand
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Tümü <span aria-hidden="true">→</span>
            </Link>
          </div>

          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {featuredPartners.map((partner) => (
              <li key={partner.id}>
                <Link
                  href={`/referanslar#${partner.id}`}
                  data-lidar-target
                  aria-label={`${partner.name} — ${partner.role}`}
                  className="flex h-12 items-center justify-center rounded-lg border border-ash/60 bg-black/65 px-3
                             backdrop-blur-md transition-colors hover:border-brand/50 hover:bg-black/85
                             outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <Image
                    src={partner.logo.src}
                    alt={partner.name}
                    width={partner.logo.width}
                    height={partner.logo.height}
                    className="max-h-6 w-auto object-contain"
                  />
                </Link>
              </li>
            ))}

            {/* YER TUTUCU: musteri logolari geldikce dolacak */}
            {Array.from({ length: emptySlots }, (_, i) => (
              <li
                key={`slot-${i}`}
                className="flex h-12 items-center justify-center rounded-lg border border-ash/40 bg-black/45 backdrop-blur-md"
              >
                <span className="telemetry text-[0.625rem] text-steel">
                  REF·{String(featuredPartners.length + i + 1).padStart(2, "0")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </BeatLayer>
  );
}
