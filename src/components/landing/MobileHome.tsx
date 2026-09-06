"use client";

import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/nav/Navbar";
import { LogoStacked } from "@/components/brand/Logo";
import { SiteFooter } from "@/components/layout/PageShell";
import { company } from "@/data/company";
import { useServiceCatalog } from "@/components/services/ServiceCatalog";
import { useLandingContent } from "./LandingContent";
import { PartnerStrip } from "./PartnerStrip";

/**
 * Kucuk ekranlarin ana sayfasi.
 *
 * Sinematik inis burada YOK - WebGL sahnesi hic yuklenmiyor (bkz.
 * LandingClient). Telefonda o sahne hem pil hem veri harciyor hem de
 * dokunmatik kaydirmayla iyi gecinmiyor; ziyaretcinin telefonda aradigi
 * sey zaten "ne yapiyorlar, nasil ulasirim".
 *
 * Metinlerin TAMAMI acilis sayfasiyla ayni kaynaktan (Duzenle sekmesi)
 * geliyor. Mobil icin ayri metin alanlari acmadik: iki surumun metni
 * ayrisirsa panelde hangisini duzenledigin belirsizlesir ve biri mutlaka
 * bayatlar.
 *
 * Sahne yerine ne kondu: harita ve "kac sehir / kac is" sayaci yok.
 * Yerine kapanis sahnesinin cumlesi duruyor - "Izmir ve Canakkale'den
 * kalkiyoruz, Turkiye'nin her yerine iniyoruz." Sayilar buyudukce
 * anlamlanan bir olcut degil, bastan dogru olan bir ifade.
 *
 * BASLIK HIYERARSISI: sinematik surumun h1'i yok (logo bir gorsel,
 * bolum basliklari h2). Arama motorlari mobil oncelikli tarama yaptigi
 * ve statik HTML'e bu surum bastigi icin sayfanin h1'i burada.
 */
export function MobileHome() {
  const landing = useLandingContent();
  const services = useServiceCatalog();

  /* Lejant isaretiyle ayni filtre: panelde bir yontemi lejanttan
     cikardiginda ana sayfanin iki surumunden de cikmali. */
  const listed = services.filter((s) => s.showInLegend !== false);

  return (
    <>
      <Navbar />

      <main className="pb-20 pt-28">
        {/* --- Karsilama --- */}
        <section className="px-6 text-center">
          <span className="tech-label block">{landing.heroEyebrow}</span>

          <LogoStacked className="mx-auto mt-6 w-[min(19rem,74vw)]" />

          <h1 className="text-balance mt-8 font-display text-[clamp(1.5rem,6.4vw,2rem)] font-bold leading-[1.14] text-paper">
            {landing.mapHeading}
          </h1>

          <div className="mt-7 flex flex-col gap-3">
            <Link
              href="/iletisim"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5
                         font-display text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-void
                         transition-colors hover:bg-brand-bright
                         outline-none focus-visible:ring-2 focus-visible:ring-paper"
            >
              Teklif alın
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/hizmetler"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-ash/70
                         px-6 py-3.5 font-display text-[0.6875rem] font-bold uppercase tracking-[0.16em]
                         text-mist transition-colors hover:border-brand/50 hover:text-paper
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Hizmetlerimiz
            </Link>
          </div>
        </section>

        <PartnerStrip className="mt-12" />

        {/* --- Yontemler --- */}
        {listed.length > 0 && (
          <Section eyebrow={landing.mapEyebrow}>
            <ul className="mt-5 flex flex-col gap-2">
              {listed.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/hizmetler/${s.slug}`}
                    className="flex items-start gap-3.5 rounded-xl border border-ash/60 bg-carbon/50 p-4
                               transition-colors hover:border-brand/40
                               outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <span
                      aria-hidden="true"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-frost/20
                                 bg-black/60 text-frost"
                    >
                      <svg viewBox="0 0 24 24" className="h-5 w-5">
                        <path
                          d={s.icon}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-2">
                        <span className="telemetry text-brand">{s.code}</span>
                        <span className="font-display text-[0.9375rem] font-semibold leading-tight text-paper">
                          {s.title}
                        </span>
                      </span>
                      {s.summary && (
                        <span className="mt-1 block text-[0.8125rem] leading-relaxed text-smoke">
                          {s.summary}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <Link
              href="/hizmetler"
              className="mt-4 inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-brand
                         transition-colors hover:text-brand-bright
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {landing.legendLinkLabel}
              <span aria-hidden="true">→</span>
            </Link>
          </Section>
        )}

        {/* --- Surec --- */}
        {landing.heroSteps.length > 0 && (
          <Section eyebrow="Nasıl çalışıyoruz">
            <ol className="mt-5 flex flex-col gap-6">
              {/* Anahtar SIRA numarasi: basliklar panelden duzenlenebiliyor,
                  ikisine ayni baslik yazilmasi listeyi bozardi. */}
              {landing.heroSteps.map((step, i) => (
                <li key={i} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-brand/40 text-brand"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5">
                      <path
                        d={step.icon}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-[1rem] font-semibold leading-tight text-paper">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-[0.875rem] leading-relaxed text-smoke">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        )}

        {/* --- Turkiye geneli / hakkimizda --- */}
        <Section eyebrow={landing.aboutEyebrow}>
          <h2 className="text-balance mt-4 font-display text-[clamp(1.375rem,5.6vw,1.75rem)] font-bold leading-[1.14] text-paper">
            {landing.aboutHeading}
            <span className="text-brand"> {landing.aboutHeadingAccent}</span>
          </h2>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-smoke">{landing.aboutBody}</p>
        </Section>

        {/* --- Is birligi (CartaX) --- */}
        <Section>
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
        </Section>

        {/* --- Kapanis cagrisi --- */}
        <section className="mt-16 px-6">
          <div className="rounded-2xl border border-brand/30 bg-brand/[0.04] p-6 text-center">
            <h2 className="text-balance font-display text-[1.125rem] font-bold leading-tight text-paper">
              Sahayı anlatın, yöntemi birlikte seçelim.
            </h2>
            <p className="mt-2 text-[0.875rem] leading-relaxed text-smoke">
              Alanın konumunu, yaklaşık büyüklüğünü ve beklediğiniz çıktıyı iletin.
            </p>

            <Link
              href="/iletisim"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand
                         px-6 py-3.5 font-display text-[0.6875rem] font-bold uppercase tracking-[0.16em]
                         text-void transition-colors hover:bg-brand-bright
                         outline-none focus-visible:ring-2 focus-visible:ring-paper"
            >
              Teklif alın
              <span aria-hidden="true">→</span>
            </Link>

            <a
              href={company.phone.href}
              className="mt-4 block text-[0.9375rem] text-mist transition-colors hover:text-brand
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {company.phone.display}
            </a>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

/** Bolum kabugu: ust etiket + govde, sayfa boyunca ayni ritim. */
function Section({ eyebrow, children }: { eyebrow?: string; children: React.ReactNode }) {
  return (
    <section className="mt-16 px-6">
      {eyebrow && <span className="tech-label block">{eyebrow}</span>}
      {children}
    </section>
  );
}
