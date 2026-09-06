"use client";

import Image from "next/image";
import Link from "next/link";
import { LogoStacked } from "@/components/brand/Logo";
import { useLandingContent } from "./LandingContent";
import { PartnerStrip } from "./PartnerStrip";

/**
 * Kucuk ekranlarin karsilama ekrani.
 *
 * Sinematik inis burada YOK - WebGL sahnesi hic yuklenmiyor (bkz.
 * LandingClient). Telefonda o sahne hem pil hem veri harciyor, ustelik
 * ziyaretcinin telefonda aradigi sey "ne yapiyorlar, nasil ulasirim".
 *
 * KARSILAMA EKRANI, ana sayfa degil. Ilk hali ic sayfalarin ozetini
 * tasiyordu: navbar, hizmet listesi, altbilgi... Hepsi baska bir sayfada
 * zaten var olan seyin tekrariydi ve ekran uzadikca karsilama olmaktan
 * cikiyordu. Simdi tek is yapiyor: kim oldugumuzu soyleyip ziyaretciyi
 * dogru sayfaya yolluyor.
 *
 * Navbar ve altbilgi BILINCLI olarak yok - yonlendirmeyi teklif dugmesi
 * ve altindaki uclu dugme yapiyor. Ic sayfalarin kendi navbar'i ve
 * altbilgisi yerinde duruyor; buradaki karar yalnizca bu ekrana ait.
 *
 * Metinlerin tamami acilis sayfasiyla ayni kaynaktan (Duzenle sekmesi)
 * geliyor. Mobil icin ayri metin alanlari acmadik: iki surumun metni
 * ayrisirsa panelde hangisini duzenledigin belirsizlesir ve biri mutlaka
 * bayatlar.
 *
 * BASLIK HIYERARSISI: sinematik surumun h1'i yok (logo bir gorsel, bolum
 * basliklari h2). Arama motorlari mobil oncelikli tarama yaptigi ve
 * statik HTML'e bu surum bastigi icin sayfanin h1'i burada.
 */
export function MobileHome() {
  const landing = useLandingContent();

  return (
    <main className="pb-16 pt-14">
      {/* --- Karsilama --- */}
      <section className="px-6 text-center">
        <span className="tech-label block">{landing.heroEyebrow}</span>

        <LogoStacked className="mx-auto mt-6 w-[min(19rem,74vw)]" />

        <h1 className="text-balance mt-8 font-display text-[clamp(1.5rem,6.4vw,2rem)] font-bold leading-[1.14] text-paper">
          {landing.mapHeading}
        </h1>

        <Link
          href="/iletisim"
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand
                     px-6 py-3.5 font-display text-[0.6875rem] font-bold uppercase tracking-[0.16em]
                     text-void transition-colors hover:bg-brand-bright
                     outline-none focus-visible:ring-2 focus-visible:ring-paper"
        >
          Teklif alın
          <span aria-hidden="true">→</span>
        </Link>

        {/* Uce bolunmus tek dugme: uc ayri hap yan yana dizildiginde
            hangisinin asil eylem oldugu belirsizlesiyordu. Tek cerceve
            icinde bolunmus haliyle teklif dugmesinin altinda ikincil bir
            katman olarak okunuyor.
            "Hakkimizda" sayfa degil, asagidaki bolume iniyor - o metnin
            kendi sayfasi yok ve yalnizca bunun icin bir sayfa acmak
            gereksiz. */}
        <nav
          aria-label="Kısayollar"
          className="mt-3 grid grid-cols-3 overflow-hidden rounded-full border border-ash/70"
        >
          <QuickLink href="#hakkimizda" divider>
            Hakkımızda
          </QuickLink>
          <QuickLink href="/hizmetler" divider>
            Hizmetlerimiz
          </QuickLink>
          <QuickLink href="/projeler">Örnek Projeler</QuickLink>
        </nav>
      </section>

      <PartnerStrip className="mt-10" />

      {/* --- Hakkimizda --- */}
      <section id="hakkimizda" className="mt-14 scroll-mt-6 px-6">
        <span className="tech-label block">{landing.aboutEyebrow}</span>
        <h2 className="text-balance mt-4 font-display text-[clamp(1.375rem,5.6vw,1.75rem)] font-bold leading-[1.14] text-paper">
          {landing.aboutHeading}
          <span className="text-brand"> {landing.aboutHeadingAccent}</span>
        </h2>
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-smoke">{landing.aboutBody}</p>
      </section>

      {/* --- Surec: uctan uca olcek, yalnizca basliklar --- */}
      {landing.heroSteps.length > 0 && (
        <section className="mt-14 px-6">
          <span className="tech-label block">Nasıl çalışıyoruz</span>
          <ProcessRow steps={landing.heroSteps} />
        </section>
      )}

      {/* --- Is birligi (CartaX) --- */}
      <section className="mt-10 px-6">
        <p className="text-[0.875rem] italic leading-relaxed text-mist">
          <a
            href="https://cartax.fixurelabs.dev"
            target="_blank"
            rel="noreferrer noopener"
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
          {landing.partnerNote}
        </p>

        <Link
          href="/hizmetler/yazilim"
          className="mt-3 inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-brand
                     transition-colors hover:text-brand-bright
                     outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {landing.partnerLinkLabel}
          <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
}

/** Uclu dugmenin bir dilimi. */
function QuickLink({
  href,
  divider = false,
  children,
}: {
  href: string;
  divider?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`px-2 py-3 text-center text-[0.6875rem] font-medium leading-tight text-mist
                  transition-colors hover:bg-graphite hover:text-paper
                  outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset
                  ${divider ? "border-r border-ash/70" : ""}`}
    >
      {children}
    </Link>
  );
}

/**
 * Surec olcegi - masaustundeki ProcessScale'in dar ekran karsiligi.
 *
 * Uctan uca ince bir cizgi ve her adimin uzerinde bir derecelendirme
 * cizigi; sayfanin dili boyunca gecen cetvel metaforu. Adim ACIKLAMALARI
 * yok: karsilama ekraninda uc paragraf okutmak yerine surecin uc adimdan
 * ibaret oldugunu tek bakista gostermek yeterli. Tam metin hizmet
 * sayfalarinda duruyor.
 */
function ProcessRow({ steps }: { steps: { icon: string; title: string }[] }) {
  return (
    <div className="relative mt-5">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-ash" />

      <ol className="grid grid-cols-3 gap-x-2">
        {/* Anahtar SIRA numarasi: basliklar panelden duzenlenebiliyor ve
            ikisine ayni basligin yazilmasi listeyi bozardi. */}
        {steps.map((step, i) => (
          <li key={i} className="relative flex flex-col items-center pt-4 text-center">
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-0 h-2 w-px -translate-x-1/2 bg-brand"
            />

            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 text-brand">
              <path
                d={step.icon}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <h3 className="mt-2 font-display text-[0.75rem] font-semibold leading-tight text-paper">
              {step.title}
            </h3>
          </li>
        ))}
      </ol>
    </div>
  );
}
