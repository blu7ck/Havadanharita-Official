"use client";

import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { PARTNER_SLOT_COUNT, type Partner } from "@/data/partners";

/**
 * Referans seridi - kesintisiz yatay akis.
 *
 * Hem sinematik acilista (HeroBeat) hem mobil ana sayfada (MobileHome)
 * kullaniliyor; bu yuzden kendi dosyasinda duruyor.
 *
 * Serit ICERIGI IKI KEZ basiliyor: animasyon -%50'ye ulastiginda ikinci
 * kopya tam olarak birincinin basladigi noktada oluyor, dolayisiyla
 * dongude gorunur bir sicrama olmuyor. Ikinci kopya erisilebilirlik
 * agacindan cikarildi - ayni logo ekran okuyucuda iki kez okunmasin.
 *
 * Imlec uzerine gelince duruyor, klavyeyle bir baglantiya
 * odaklanildiginda da: akan bir seride sekmeyle girip hedefi kaybetmek
 * kotu bir deneyim.
 *
 * `data-interactive` sart: sinematik acilistaki anlati katmanlari
 * `pointer-events: none` ile duruyor (bkz. globals.css .beat-layer) ve
 * yalnizca baglanti/dugme isaretciyi yakaliyor. Bu isaret olmadan serit
 * KUTUSU hover almiyor, durdurma kurali hic tetiklenmiyordu.
 *
 * Kenarlardaki maske, logolarin serit sinirinda aniden kesilmesi yerine
 * yumusakca silinmesini sagliyor. Satir ici stille veriliyor: Tailwind
 * sinif adlarini kaynakta METIN olarak ariyor, sablon icine gomulen bir
 * deger derlemeye girmiyor ve kural hic uretilmiyordu.
 */
const EDGE_MASK = "linear-gradient(to right, transparent, #000 7%, #000 93%, transparent)";

export function PartnerStrip({
  partners,
  className = "",
}: {
  partners: Partner[];
  className?: string;
}) {
  const featuredPartners = partners
    .filter((partner) => partner.featured)
    .sort((a, b) => a.order - b.order);
  const emptySlots = Math.max(0, PARTNER_SLOT_COUNT - featuredPartners.length);
  const slots: ({ kind: "logo"; partner: (typeof featuredPartners)[number] } | { kind: "slot"; index: number })[] = [
    ...featuredPartners.map((partner) => ({ kind: "logo" as const, partner })),
    ...Array.from({ length: emptySlots }, (_, index) => ({ kind: "slot" as const, index })),
  ];

  return (
    <div
      data-interactive
      className={`marquee w-full overflow-hidden ${className}`}
      style={{ maskImage: EDGE_MASK, WebkitMaskImage: EDGE_MASK }}
    >
      <ul className="marquee-track flex w-max gap-2">
        {[0, 1].map((copy) => (
          <Fragment key={copy}>
            {slots.map((slot, i) => (
              <li key={`${copy}-${i}`} className="w-36 shrink-0" aria-hidden={copy === 1 ? true : undefined}>
                {slot.kind === "logo" ? (
                  <PartnerLogo partner={slot.partner} live={copy === 0} />
                ) : (
                  <EmptySlot
                    index={slot.index}
                    total={featuredPartners.length}
                    live={copy === 0}
                  />
                )}
              </li>
            ))}
          </Fragment>
        ))}
      </ul>
    </div>
  );
}

const SLOT_BOX =
  "flex h-12 items-center justify-center rounded-lg border bg-black/65 px-3 backdrop-blur-md";

/**
 * IKI KOPYA DA BAGLANTI.
 *
 * Onceki halinde ikinci kopya duz `<span>` idi. Serit surekli aktigi icin
 * ekranda gorunen logo yari yariya ikinci kopya oluyordu ve tiklama
 * hicbir sey yapmiyordu. Simdi ikisi de `<Link>`; ikinci kopya
 * erisilebilirlik agacindan zaten cikarilmis (li uzerinde aria-hidden),
 * ustune `tabIndex={-1}` ile sekme sirasindan da cikariliyor - gizli bir
 * ogeye klavyeyle odaklanmak erisilebilirlik hatasi olurdu.
 */
function PartnerLogo({
  partner,
  live,
}: {
  partner: Partner;
  live: boolean;
}) {
  return (
    <Link
      href={`/referanslar#${partner.id}`}
      data-lidar-target
      tabIndex={live ? undefined : -1}
      aria-label={live ? `${partner.name} — ${partner.role}` : undefined}
      className={`${SLOT_BOX} border-ash/60 transition-colors hover:border-brand/50 hover:bg-black/85
                  outline-none focus-visible:ring-2 focus-visible:ring-brand`}
    >
      <Image
        src={partner.logo.src}
        alt={live ? partner.name : ""}
        width={partner.logo.width}
        height={partner.logo.height}
        className="max-h-6 w-auto object-contain"
      />
    </Link>
  );
}

/* YER TUTUCU: musteri logolari geldikce dolacak.
   Bunlar da referans sayfasina gidiyor - serit tek bir tiklanabilir birim
   gibi davraniyor; ziyaretci dolu mu bos mu kutuya denk geldigini
   hesaplamak zorunda kalmiyor. */
function EmptySlot({ index, total, live }: { index: number; total: number; live: boolean }) {
  return (
    <Link
      href="/referanslar"
      data-lidar-target
      tabIndex={live ? undefined : -1}
      aria-label={live ? "Referanslar" : undefined}
      className={`${SLOT_BOX} border-ash/40 bg-black/45 transition-colors hover:border-brand/40 hover:bg-black/70
                  outline-none focus-visible:ring-2 focus-visible:ring-brand`}
    >
      <span className="telemetry text-[0.625rem] text-steel">
        REF·{String(total + index + 1).padStart(2, "0")}
      </span>
    </Link>
  );
}
