import type { Metadata } from "next";
import { sayfaMeta } from "@/lib/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationNode, partnerNodes } from "@/lib/structured-data";
import Link from "next/link";
import Image from "next/image";
import { PageShell } from "@/components/layout/PageShell";
import { partners } from "@/data/partners";

export const metadata: Metadata = sayfaMeta({
  title: "Referanslar",
  description:
    "Havadan Harita'nın birlikte çalıştığı kurumlar ve iş ortakları; CartaX görüntüleme platformunun geliştiricisi Fixurelabs dahil.",
  path: "/referanslar",
});

/** Serit ile ayni kaynak: acilistaki logolar buradaki bolumlere baglaniyor. */
const EMPTY_SLOTS = Math.max(0, 6 - partners.length);

export default function ReferencesPage() {
  return (
    <>
      {/* Her ortak bir Organization, urunu bir SoftwareApplication.
          `sameAs` ortagin kendi adresine isaret ediyor: arama motoru
          buradaki varligi dogru siteyle eslestirebiliyor. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [organizationNode(), ...partners.flatMap(partnerNodes)],
        }}
      />

      <PageShell
        eyebrow="Referanslar"
        title={
          <>
            Birlikte iş ürettiğimiz <span className="text-brand">kurumlar.</span>
          </>
        }
        lead="Sahayı tanıyan ekiplerle çalışıyoruz. Aşağıdaki kurumlarla yürüttüğümüz işlerde ölçüm, işleme ve teslim süreçlerinin tamamı ortak bir standartta ilerledi."
      >
        <section className="mt-12">
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-ash/60 bg-ash/60 sm:grid-cols-2">
            {partners.map((partner) => (
              <li
                key={partner.id}
                id={partner.id}
                className="flex scroll-mt-32 items-center gap-5 bg-carbon/70 p-5"
              >
                <span className="flex h-14 w-32 shrink-0 items-center justify-center rounded-lg border border-ash/50 bg-black/50 px-3">
                  <Image
                    src={partner.logo.src}
                    alt={partner.name}
                    width={partner.logo.width}
                    height={partner.logo.height}
                    className="max-h-8 w-auto object-contain"
                  />
                </span>
                <div>
                  <h3 className="font-display text-[0.9375rem] font-semibold text-paper">{partner.name}</h3>
                  <p className="mt-1 text-[0.8125rem] leading-relaxed text-smoke">{partner.role}</p>
                  {partner.website && (
                    <a
                      href={partner.website}
                      target="_blank"
                      rel="noreferrer noopener"
                      data-lidar-target
                      className="mt-1.5 inline-block text-[0.75rem] text-smoke transition-colors hover:text-brand
                                 outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      Siteye git <span aria-hidden="true">→</span>
                    </a>
                  )}
                </div>
              </li>
            ))}

            {Array.from({ length: EMPTY_SLOTS }, (_, i) => (
              <li
                key={`slot-${i}`}
                className="flex h-24 items-center justify-center bg-carbon/40"
              >
                <span className="telemetry text-[0.625rem] text-steel">
                  REF·{String(partners.length + i + 1).padStart(2, "0")}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[0.75rem] text-steel">
            Diğer kurum logoları müşteri onayıyla yayımlanacaktır.
          </p>
        </section>

        <section className="mt-14 rounded-2xl border border-ash/60 bg-carbon/60 p-8">
          <h2 className="font-display text-xl font-bold text-paper">Benzer bir iş mi arıyorsunuz?</h2>
          <p className="text-balance mt-3 max-w-xl text-[0.875rem] leading-relaxed text-smoke">
            Sektörünüze yakın tamamlanmış çalışmaların kapsamını, süresini ve teslim
            formatlarını paylaşabiliriz.
          </p>
          <Link
            href="/iletisim"
            data-lidar-target
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-ash/70 px-5 py-2.5 text-[0.8125rem]
                       text-mist transition-colors hover:border-brand/60 hover:text-paper
                       outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            İletişime geçin
            <span aria-hidden="true">→</span>
          </Link>
        </section>
      </PageShell>
    </>
  );
}
