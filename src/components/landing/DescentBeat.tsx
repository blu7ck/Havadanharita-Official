"use client";

import Image from "next/image";
import { BeatLayer } from "./BeatLayer";
import { BEATS } from "@/lib/timeline";

/**
 * Alcalma: bulut katmanlarindan gecerken firmanin konumlandirmasi.
 * Kisa tutuldu - burada sahne konusuyor, metin araya girmemeli.
 */

const PILLARS = [
  {
    code: "01",
    title: "Uçuş ve saha",
    body: "Uçuş planı, yer kontrol noktası tesisi ve saha ölçümü; izin süreçleri dahil.",
  },
  {
    code: "02",
    title: "İşleme ve doğruluk",
    body: "Dengeleme, sınıflandırma ve doğruluk raporu. Her teslimin ölçülebilir bir hata bütçesi var.",
  },
  {
    code: "03",
    title: "Teslim ve entegrasyon",
    body: "Kurum standardında formatlar; mevcut CBS ve BIM ortamınıza doğrudan giren veri.",
  },
];

export function DescentBeat() {
  return (
    <BeatLayer beat={BEATS.descent}>
      <div className="mx-auto w-full max-w-5xl px-6">
        <span className="tech-label mb-5 block">Nasıl çalışıyoruz</span>

        <h2 className="text-balance max-w-2xl font-display text-[clamp(1.75rem,4.4vw,3.25rem)] font-bold leading-[1.05] text-paper">
          Ham görüntü değil,
          <span className="text-brand"> karar verilebilir veri.</span>
        </h2>

        <p className="text-balance mt-5 max-w-xl text-[0.9375rem] leading-relaxed text-smoke">
          Uçuştan teslime kadar süreç tek elde. Çıktı bir görsel değil, üzerinde
          hesap yapılabilen, ölçüsü belgelenmiş coğrafi veri.
        </p>

        <ul className="mt-12 grid gap-px overflow-hidden rounded-xl border border-ash/60 bg-ash/60 sm:grid-cols-3">
          {PILLARS.map((p) => (
            <li key={p.code} className="bg-carbon/80 p-5 backdrop-blur-sm">
              <span className="text-[0.6875rem] font-bold tracking-[0.14em] text-brand">{p.code}</span>
              <h3 className="mt-3 font-display text-[0.9375rem] font-semibold text-paper">{p.title}</h3>
              <p className="mt-2 text-[0.8125rem] leading-relaxed text-smoke">{p.body}</p>
            </li>
          ))}
        </ul>

        {/* Is birligi. Metin taslak - CartaX'in bu isteki rolunu musteri
            netlestirdiginde guncellenecek. */}
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-ash/50
                        bg-carbon/60 px-5 py-4 backdrop-blur-sm">
          <span className="tech-label whitespace-nowrap">İş birliği</span>
          <a
            href="https://cartax.fixurelabs.dev"
            target="_blank"
            rel="noreferrer noopener"
            data-lidar-target
            className="shrink-0 rounded outline-none transition-opacity hover:opacity-80
                       focus-visible:ring-2 focus-visible:ring-brand"
          >
            <Image
              src="/brand/cartax-wordmark.webp"
              alt="CartaX"
              width={1000}
              height={288}
              className="h-6 w-auto"
              priority={false}
            />
          </a>
          <p className="text-[0.8125rem] leading-relaxed text-smoke">
            İş ortağımız <span className="text-mist">Fixurelabs</span>&apos;in ürünü
            <span className="text-mist"> CartaX </span>ile teslim edilen ortofoto, nokta bulutu ve
            3B modeller tarayıcıdan görüntülenebiliyor; ekipler veriyi indirmeden inceleyip
            paylaşabiliyor.
          </p>
        </div>
      </div>
    </BeatLayer>
  );
}
