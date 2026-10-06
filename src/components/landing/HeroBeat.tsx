"use client";

import Image from "next/image";
import Link from "next/link";
import { LogoStacked } from "@/components/brand/Logo";
import { PartnerStrip } from "./PartnerStrip";
import { BeatLayer } from "./BeatLayer";
import { BEATS } from "@/lib/timeline";
import { useLandingContent } from "./LandingContent";
import type { LandingStep } from "@/data/landing";
import type { Partner } from "@/data/partners";

/**
 * Acilis: atmosfer sinirinda karsilama.
 *
 * Dikey siralama:
 *   logo -> referans seridi -> [navbar, kendi katmaninda 60svh] ->
 *   surec olcegi -> is birligi cumlesi
 *
 * Referans seridi logonun hemen altina alindi: marka isaretinin ardindan
 * "kimlerle calisiyoruz" gelmesi dogal bir sira, ustelik serit ile logo
 * ayni merkez ekseninde duruyor. Surec bilgisi ise navbarin altinda,
 * sayfanin alt bandinda kaliyor - okunacak, bakilacak degil.
 */

/* Adimlarin metni ve sembolu artik panelden geliyor (Duzenle > Surec
   adimlari). Onceki sabit dizi src/data/landing.ts icinde YEDEK olarak
   duruyor: Supabase erisilemezse sahne yine ayni uc adimla aciliyor. */

export function HeroBeat({ partners }: { partners: Partner[] }) {
  const landing = useLandingContent();

  return (
    <BeatLayer beat={BEATS.atmosphere} className="justify-center">
      {/* Alt perde: dunyanin parlak kenari tam bu bandin ustunden geciyor
          ve metni yutuyordu. Yumusak bir karartma kontrasti geri veriyor,
          kenari belli bir panel olusturmadan. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[42svh]
                   bg-gradient-to-t from-black/92 via-black/65 to-transparent"
      />

      <div className="relative flex h-svh w-full flex-col items-center px-6 md:px-28">
        <div className="flex w-full flex-col items-center pt-[5svh] text-center">
          <span className="tech-label mb-5 block">{landing.heroEyebrow}</span>

          {/* Logo yaziyi kendi icinde tasiyor; genislik ucuncu bir sinira
              daha bagli (svh): en/boy orani 1.94 oldugu icin genisligi
              buyutmek yuksekligi de buyutuyor ve navbar 60svh'de duruyor. */}
          <LogoStacked className="w-[min(47.5rem,88vw,62svh)]" />

          <PartnerStrip partners={partners} className="mt-4 max-w-4xl" />
        </div>

        {/* Navbar 60svh'de; bu blok onun altindaki alt bant.
            Alt bosluk 6svh: kaydirma ipucu kaldirildiktan sonra altta
            bosa kalan yer banda verildi. Bant asagi indi, navbar ile
            surec olcegi arasindaki nefes 88px'ten ~135px'e cikti.

            max-w-[92rem]: "uctan uca" yalnizca normal ekranlarda dogru.
            Genis monitorlerde sinirsiz birakildiginda ucuncu adim ekranin
            sag kenarina yapisiyor ve uc sutun birbirinden kopuyordu. */}
        <div className="mx-auto mt-auto w-full max-w-[92rem] shrink-0 pb-[6svh]">
          <ProcessScale steps={landing.heroSteps} />
          <PartnerNote note={landing.partnerNote} linkLabel={landing.partnerLinkLabel} />
        </div>
      </div>
    </BeatLayer>
  );
}

/**
 * Surec olcegi.
 *
 * Uc adim yatay bir olcek uzerinde duruyor: uctan uca ince bir cizgi ve
 * her adimin uzerinde bir derecelendirme cizigi. Sayfanin sol kenarindaki
 * irtifa seridi zaten bir cetvel; surec de ayni dili konusuyor.
 *
 * Icerik ORTALANMIS: ustteki logo ve referans seridi merkez eksende
 * duruyor, adimlar sola dayali kalinca blok kendi icinde kayik
 * gorunuyordu. Sira numaralari (01/02/03) kaldirildi - anlami sembol
 * tasiyor, numara yalnizca gurultu ekliyordu.
 *
 * Punto: govde 14px, navbar baglantilari ve CartaX satiriyla ayni.
 * Bir ara 17px'e cikarilmisti cunku metin okunmuyordu; asil sebep
 * boyut degil kontrastti (dunyanin parlak kenari). Alt perde ve daha
 * acik gri gelince o sorun cozuldu, buyuk punto ise destek metnini
 * navigasyondan daha bagirgan hale getiriyordu - hiyerarsi ters
 * donuyordu.
 */
function ProcessScale({ steps }: { steps: LandingStep[] }) {
  return (
    <div className="relative">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-ash" />

      <ol className="grid gap-x-10 gap-y-8 sm:grid-cols-3">
        {/* Anahtar SIRA numarasi: basliklar panelden duzenlenebiliyor ve
            iki adima ayni basligin yazilmasi React'in listeyi yanlis
            eslestirmesine yol acardi. */}
        {steps.map((step, i) => (
          <li key={i} className="relative flex flex-col items-center pt-5 text-center">
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-0 h-2.5 w-px -translate-x-1/2 bg-brand"
            />

            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 text-brand">
              <path
                d={step.icon}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <h3 className="mt-2.5 font-display text-[1.0625rem] font-semibold leading-tight text-paper">
              {step.title}
            </h3>

            <p className="mt-1.5 max-w-sm text-[0.875rem] leading-relaxed text-mist">{step.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * Is birligi notu.
 *
 * Cumlenin ilk "CartaX" kelimesinin YERINE wordmark geciyor - urun adi
 * kendi harfleriyle yaziliyor. Isaret `em` biriminde olculendigi icin
 * metinle birlikte buyuyup kuculuyor ve satir icinde oturuyor.
 *
 * Isaret cartax.world adresine baglaniyor (yeni sekme).
 * "Fixurelabs" bu cumlede gecmiyor; referans seridinde zaten kendi
 * logosuyla duruyor ve /hizmetler/yazilim sayfasinda duz metin olarak
 * anlatiliyor - burada tekrar etmenin bir kazanci yok.
 *
 * Genislik sinirlanmiyor - cumle tek satirda kalmali; kapsayici bant
 * zaten 92rem ile sinirli.
 */
function PartnerNote({ note, linkLabel }: { note: string; linkLabel: string }) {
  return (
    <p className="mt-5 text-center text-[0.875rem] italic leading-relaxed text-mist">
      <a
        href="https://cartax.world"
        target="_blank"
        rel="noreferrer noopener"
        data-lidar-target
        aria-label="CartaX — yeni sekmede açılır"
        className="inline-block rounded align-[-0.2em] transition-opacity hover:opacity-75
                   outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <Image
          src="/brand/cartax-logo-signature.png"
          alt="CartaX"
          width={1016}
          height={300}
          className="block h-[1.15em] w-auto"
        />
      </a>{" "}
      {note}{" "}
      {/* not-italic: cumlenin tamami italik, baglanti degil - italik
          burada CartaX cumlesini yan not olarak isaretliyor, eylem
          cagrisini degil. */}
      <Link
        href="/hizmetler/yazilim"
        data-lidar-target
        className="whitespace-nowrap not-italic text-brand transition-colors hover:text-brand-bright
                   outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        {linkLabel} <span aria-hidden="true">→</span>
      </Link>
    </p>
  );
}
