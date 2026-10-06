"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LogoStacked } from "@/components/brand/Logo";
import { LinkedInLink } from "@/components/brand/LinkedInLink";
import { SiteFooter } from "@/components/layout/PageShell";
import { useServiceCatalog } from "@/components/services/ServiceCatalog";
import { useCityCatalog } from "@/components/map/CityCatalog";
import { useLandingContent } from "./LandingContent";
import { PartnerStrip } from "./PartnerStrip";
import type { Service } from "@/data/service-types";
import type { Partner } from "@/data/partners";

/**
 * Kucuk ekranlarin karsilama ekrani.
 *
 * Sinematik inis burada YOK - WebGL sahnesi hic yuklenmiyor (bkz.
 * LandingClient). Telefonda o sahne hem pil hem veri harciyor, ustelik
 * ziyaretcinin telefonda aradigi sey "ne yapiyorlar, nasil ulasirim".
 *
 * KARSILAMA EKRANI, ana sayfa degil. Ilk hali ic sayfalarin ozetini alt
 * alta diziyordu ve ekran uzadikca karsilama olmaktan cikiyordu. Simdi
 * uc bolum uclu dugmenin altinda KAPALI duruyor: ziyaretci hangisini
 * merak ediyorsa onu aciyor, ekran kisa kaliyor.
 *
 * Baslangicta hicbiri secili degil - acilir acilmaz bir bolumu dayatmak
 * yerine ekran once markayi ve teklif cagrisini gosteriyor.
 *
 * Navbar YOK: yonlendirmeyi teklif dugmesi, uclu dugme ve altbilgi
 * yapiyor. Ic sayfalarin kendi navbar'i yerinde duruyor; buradaki karar
 * yalnizca bu ekrana ait.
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
type PanelId = "hakkimizda" | "hizmetler" | "projeler";

export function MobileHome({ partners }: { partners: Partner[] }) {
  const landing = useLandingContent();
  const services = useServiceCatalog();
  const cities = useCityCatalog();

  const [open, setOpen] = useState<PanelId | null>(null);
  const toggle = (id: PanelId) => setOpen((v) => (v === id ? null : id));

  return (
    <>
      <main className="pb-16 pt-14">
        {/* --- Karsilama --- */}
        <section className="px-6 text-center">
          <span className="tech-label block">{landing.heroEyebrow}</span>

          <LogoStacked className="mx-auto mt-6 w-[min(19rem,74vw)]" />

          <h1 className="text-balance mt-8 font-display text-[clamp(1.5rem,6.4vw,2rem)] font-bold leading-[1.14] text-paper">
            {landing.mapHeading}
          </h1>

          {/* Tek eylem dugmesi. "Iletisim" ayri bir dugme olarak
              durmuyordu cunku ikisi de ayni sayfaya gidiyor - ayni isi
              yapan iki cagri, hangisinin asil oldugunu belirsizlestirir. */}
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
              katman olarak okunuyor. */}
          <div className="mt-3 grid grid-cols-3 overflow-hidden rounded-full border border-ash/70">
            <PanelButton id="hakkimizda" open={open} onToggle={toggle} divider>
              Hakkımızda
            </PanelButton>
            <PanelButton id="hizmetler" open={open} onToggle={toggle} divider>
              Hizmetlerimiz
            </PanelButton>
            <PanelButton id="projeler" open={open} onToggle={toggle}>
              Örnek Projeler
            </PanelButton>
          </div>
        </section>

        {/* Serit dugmelerin hemen altinda, ACILAN BOLUMDEN ONCE duruyor:
            aksi halde bir bolum acildiginda serit asagi itiliyor ve
            ekranin sabit kalmasi gereken ust yarisi her tiklamada
            yerinden oynuyordu. Acilan icerik seridin altina yaziliyor. */}
        <PartnerStrip partners={partners} className="mt-10" />

        {/* --- Acilan bolum --- */}
        {open === "hakkimizda" && (
          <Panel id="hakkimizda" eyebrow={landing.aboutEyebrow}>
            <h2 className="text-balance mt-4 font-display text-[clamp(1.25rem,5.2vw,1.625rem)] font-bold leading-[1.14] text-paper">
              {landing.aboutHeading}
              <span className="text-brand"> {landing.aboutHeadingAccent}</span>
            </h2>
            <p className="mt-4 text-[0.9375rem] leading-relaxed text-smoke">{landing.aboutBody}</p>

            <LinkedInLink className="mt-4" />

            {/* Surec ve CartaX satiri burada: ikisi de "nasil calisiyoruz"
                sorusunun cevabi - biri sahadaki adimlari, oteki teslim
                edilen veriye nasil eristigini anlatiyor. Ekranin altinda
                ayri bolumler olarak durduklarinda hangi baglama ait
                olduklari belirsizdi, ustelik CartaX satiri tek basina
                kalmisti. */}
            {landing.heroSteps.length > 0 && (
              <div className="mt-8 border-t border-ash/60 pt-6">
                <span className="tech-label block">Nasıl çalışıyoruz</span>
                <ProcessRow steps={landing.heroSteps} />
              </div>
            )}

            <p className="mt-8 text-[0.875rem] italic leading-relaxed text-mist">
              <a
                href="https://cartax.world"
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

            <PanelLink href="/hizmetler/yazilim">{landing.partnerLinkLabel}</PanelLink>
          </Panel>
        )}

        {open === "hizmetler" && (
          <Panel id="hizmetler" eyebrow={landing.mapEyebrow}>
            <ServiceList
              /* Lejant isaretiyle ayni filtre: panelde bir yontemi
                 lejanttan cikardiginda ana sayfanin iki surumunden de
                 cikmali. */
              services={services.filter((s) => s.showInLegend !== false)}
            />
            <PanelLink href="/hizmetler">{landing.legendLinkLabel}</PanelLink>
          </Panel>
        )}

        {open === "projeler" && (
          <Panel id="projeler" eyebrow="Örnek Projeler">
            <ProjectList cities={cities} services={services} />
            <PanelLink href="/projeler">Tüm projeler</PanelLink>
          </Panel>
        )}

      </main>

      <SiteFooter />
    </>
  );
}

/* ---------------------------------------------------------------- parca */

/**
 * Uclu dugmenin bir dilimi.
 *
 * `role="tab"` KULLANILMIYOR: sekme deseni her zaman bir tanesinin secili
 * olmasini gerektirir, burada hicbiri secili olmadan basliyor ve acik
 * olana tekrar basinca kapaniyor. Dogru anlatim acilir bolum, yani
 * `aria-expanded` + `aria-controls`.
 */
function PanelButton({
  id,
  open,
  onToggle,
  divider = false,
  children,
}: {
  id: PanelId;
  open: PanelId | null;
  onToggle: (id: PanelId) => void;
  divider?: boolean;
  children: React.ReactNode;
}) {
  const active = open === id;

  return (
    <button
      type="button"
      onClick={() => onToggle(id)}
      aria-expanded={active}
      aria-controls={`panel-${id}`}
      className={`px-2 py-3 text-center text-[0.6875rem] font-medium leading-tight transition-colors
                  outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset
                  ${divider ? "border-r border-ash/70" : ""}
                  ${active ? "bg-brand text-void" : "text-mist hover:bg-graphite hover:text-paper"}`}
    >
      {children}
    </button>
  );
}

function Panel({
  id,
  eyebrow,
  children,
}: {
  id: PanelId;
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <section id={`panel-${id}`} className="mt-8 px-6">
      <span className="tech-label block">{eyebrow}</span>
      {children}
    </section>
  );
}

function PanelLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="mt-4 inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-brand
                 transition-colors hover:text-brand-bright
                 outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      {children}
      <span aria-hidden="true">→</span>
    </Link>
  );
}

function ServiceList({ services }: { services: Service[] }) {
  if (services.length === 0) {
    return (
      <p className="mt-4 text-[0.875rem] leading-relaxed text-smoke">
        Hizmet listesi hazırlanıyor.
      </p>
    );
  }

  return (
    <ul className="mt-4 flex flex-col gap-2">
      {services.map((s) => (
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
  );
}

/**
 * Proje ozeti.
 *
 * Sahalar sehir sehir degil DUZ liste olarak veriliyor: telefonda
 * ziyaretci "hangi sehirde is yapmislar" diye degil "benim isime benzer
 * is var mi" diye bakiyor. Adresi olmayan kayit baglanti olmadan, duz
 * satir olarak duruyor - detay sayfasi yoksa tiklanabilir gostermek
 * yaniltici olur.
 */
function ProjectList({
  cities,
  services,
}: {
  cities: ReturnType<typeof useCityCatalog>;
  services: Service[];
}) {
  const projects = cities.flatMap((c) => c.projects.map((p) => ({ ...p, cityName: c.name })));

  if (projects.length === 0) {
    return (
      <p className="mt-4 text-[0.875rem] leading-relaxed text-smoke">
        Tamamlanan işler yayına alındıkça burada görünecek.
      </p>
    );
  }

  return (
    <ul className="mt-4 flex flex-col gap-2">
      {projects.map((p) => {
        const code = services.find((s) => s.slug === p.serviceSlug)?.code;
        const body = (
          <>
            <span className="flex items-baseline gap-2">
              {code && <span className="telemetry text-brand">{code}</span>}
              {p.year !== null && <span className="telemetry text-steel">{p.year}</span>}
              <span className="telemetry ml-auto text-smoke">{p.cityName}</span>
            </span>
            <span className="mt-1.5 block text-[0.875rem] leading-snug text-paper">{p.title}</span>
          </>
        );

        return (
          <li key={p.id}>
            {p.slug ? (
              <Link
                href={`/projeler/${p.slug}`}
                className="block rounded-xl border border-ash/60 bg-carbon/50 p-4 transition-colors
                           hover:border-brand/40 outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {body}
              </Link>
            ) : (
              <div className="rounded-xl border border-ash/60 bg-carbon/50 p-4">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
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
