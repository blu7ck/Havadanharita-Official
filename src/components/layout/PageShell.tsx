import Link from "next/link";
import { Navbar } from "@/components/nav/Navbar";
import { LogoLockup } from "@/components/brand/Logo";
import { SmoothScroll } from "@/components/scroll/SmoothScroll";
import { company, offices } from "@/data/company";

/**
 * Ic sayfalarin ortak kabugu.
 *
 * Acilis sayfasi sinematik bir inis; buradaki sayfalar ise sakin, hizli ve
 * icerik agirlikli. Ayni marka dili (siyah zemin, altin vurgu, mono teknik
 * etiketler) korunuyor ama 3B sahne yok - arama motorunun ve aceleci bir
 * ziyaretcinin ulasmasi gereken bilgi burada duruyor.
 */
export function PageShell({
  eyebrow,
  title,
  lead,
  wide = false,
  children,
}: {
  /** Ust etiket. Dugum kabul ediyor cunku detay sayfalarinda kirinti
      yolu (breadcrumb) baglantisi olarak kullaniliyor. */
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  lead?: string;
  /** Medyali sunum duzenleri icin genis kolon. Metin sayfalari dar kalir. */
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      <SmoothScroll />
      <Navbar />
      <main className={`mx-auto w-full px-6 pb-24 pt-32 md:pt-40 ${wide ? "max-w-6xl" : "max-w-5xl"}`}>
        <header className="border-b border-ash/60 pb-10">
          <span className="tech-label block">{eyebrow}</span>
          <h1 className="text-balance mt-4 max-w-3xl font-display text-[clamp(1.875rem,5vw,3.25rem)] font-bold leading-[1.05] text-paper">
            {title}
          </h1>
          {lead && (
            <p className="text-balance mt-5 max-w-2xl text-[0.9375rem] leading-relaxed text-smoke">{lead}</p>
          )}
        </header>

        {children}
      </main>

      <SiteFooter />
    </>
  );
}

const FOOTER_LINKS = [
  { href: "/hizmetler", label: "Hizmetlerimiz" },
  { href: "/projeler", label: "Örnek Projeler" },
  { href: "/referanslar", label: "Referanslar" },
  { href: "/iletisim", label: "İletişim" },
  { href: "/cerez-politikasi", label: "Çerez Politikası" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-ash/60 bg-carbon/40">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-12 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href="/" className="inline-flex outline-none focus-visible:ring-2 focus-visible:ring-brand">
            <LogoLockup markClass="h-9 w-auto" />
          </Link>
          <p className="mt-4 max-w-xs text-[0.8125rem] leading-relaxed text-smoke">
            İnsansız hava araçlarıyla fotogrametri, LiDAR ve 3B modelleme.
            İzmir merkez, Çanakkale şube; Türkiye geneli saha operasyonu.
          </p>
          <dl className="mt-4 flex flex-col gap-2">
            {offices.map((office) => (
              <div key={office.id} className="max-w-xs">
                <dt className="text-[0.5625rem] font-bold uppercase tracking-[0.16em] text-brand">
                  {office.kind} · {office.city}
                </dt>
                <dd className="mt-0.5 text-[0.75rem] leading-relaxed text-smoke">{office.address}</dd>
              </div>
            ))}
          </dl>
        </div>

        <nav aria-label="Alt bilgi bağlantıları">
          <ul className="flex flex-col gap-2.5">
            {FOOTER_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  data-lidar-target
                  className="text-[0.8125rem] text-smoke transition-colors hover:text-brand
                             outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="text-[0.8125rem] text-smoke">
          <a
            href={`mailto:${company.email}`}
            data-lidar-target
            className="block transition-colors hover:text-brand outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {company.email}
          </a>
          <a
            href={company.phone.href}
            data-lidar-target
            className="mt-2 block transition-colors hover:text-brand outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {company.phone.display}
          </a>
          <p className="mt-6 text-[0.6875rem] leading-relaxed text-smoke">
            {company.legalName}
            <br />© {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  );
}
