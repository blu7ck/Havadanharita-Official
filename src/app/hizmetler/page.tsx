import type { Metadata } from "next";
import { sayfaMeta } from "@/lib/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { itemListGraph } from "@/lib/structured-data";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { ServiceFrame } from "@/components/services/ServiceFrame";
import type { Service } from "@/data/service-types";
import { getServices } from "@/lib/content/services";

/* Aciklama 155 karakterin altinda: Google bundan uzunu kesiyor ve cumle
   yarida kaliyor. Onceki hali 169 karakterle butun yontemleri saymaya
   calisiyordu; liste zaten sayfada. */
export const metadata: Metadata = sayfaMeta({
  title: "Hizmetlerimiz",
  description:
    "Hava LiDAR, yersel lazer tarama, drone ile haritalama, fotogrametri, halihazır harita üretimi, batimetri ve 3B modelleme — on yöntem, tek sayfada.",
  path: "/hizmetler",
});

/**
 * Hizmet sunumu.
 *
 * Onceki hali 10 hizmeti iki kolonlu bir kart izgarasina sikistiriyordu:
 * okuyan kisi kendi ihtiyacini tarayamiyor, hepsi tek URL uzerinde
 * yarisiyordu. Yeni yapi ikiye ayriliyor:
 *
 *  - Bu sayfa bir SUNUM: her yontem tam genislikte, medya alani ve metin
 *    donusumlu. Amac "benim isim hangisi" sorusuna bakisla cevap vermek.
 *  - Her yontemin ayrica kendi sayfasi var (/hizmetler/<slug>). Arama ve
 *    uretken arama degeri orada: kendi basligi, uzun anlatimi, sureci,
 *    SSS'i ve yapilandirilmis verisi olan 10 ayri sayfa.
 *
 * Ustteki yontem seridi sayfa ici capalara gidiyor; her bolum kendi detay
 * sayfasina cikiyor.
 */
export default async function ServicesPage() {
  const services = await getServices();

  return (
    <>
      {/* Katalogun bir gezinti menusu degil ICERIK oldugunu soyluyor;
          her yontem kendi detay sayfasina isaret ediyor. */}
      {services.length > 0 && (
        <JsonLd
          data={itemListGraph({
            id: "/hizmetler",
            name: "Havadan Harita hizmetleri",
            items: services.map((s) => ({ url: `/hizmetler/${s.slug}`, name: s.title })),
          })}
        />
      )}

      <PageShell
        wide
        eyebrow="Hizmetlerimiz"
        title={
          <>
            Her arazi tipine ve her doğruluk beklentisine{" "}
            <span className="text-brand">karşılık gelen bir yöntem.</span>
          </>
        }
        lead="Alanın büyüklüğü, bitki örtüsü ve istenen doğruluk hangi yöntemin kullanılacağını belirler. Aşağıda her yöntemin ne işe yaradığı, nerede kullanıldığı ve neyi teslim ettiği ayrı ayrı duruyor."
      >
        {/* Katalog bosken (hepsi silinmis ya da yayindan kaldirilmis) seritle
            bolumler hic basilmiyor; bos bir gezinme seridi ve arkasindaki
            bosluk sayfayi bozuk gosteriyordu. */}
        {services.length > 0 && (
          <>
            <ServiceIndex services={services} />

            <div className="mt-16 flex flex-col gap-20 md:gap-28">
              {services.map((s, i) => (
                <ServiceSection key={s.slug} service={s} index={i} />
              ))}
            </div>
          </>
        )}

        <ClosingCta />
      </PageShell>
    </>
  );
}

/** Yontem seridi: sayfaya girer girmez tum katalog goz onunde. */
function ServiceIndex({ services }: { services: Service[] }) {
  return (
    <nav aria-label="Yöntemler" className="mt-10">
      <ul className="flex flex-wrap gap-2">
        {services.map((s) => (
          <li key={s.slug}>
            <a
              href={`#${s.slug}`}
              data-lidar-target
              className="group inline-flex items-baseline gap-2 rounded-full border border-ash/70 bg-carbon/60 px-3.5 py-2
                         transition-colors hover:border-brand/50 hover:bg-graphite
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <span className="telemetry text-brand">{s.code}</span>
              <span className="text-[0.8125rem] text-mist group-hover:text-paper">{s.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ServiceSection({ service: s, index }: { service: Service; index: number }) {
  /* Medya tek/cift sirada yer degistiriyor: gozun sayfayi zikzak takip
     etmesi, ust uste ayni duzenden daha az yoruyor. */
  const mediaFirst = index % 2 === 0;

  return (
    <section id={s.slug} className="scroll-mt-28">
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
        <div className={mediaFirst ? "md:order-1" : "md:order-2"}>
          <ServiceFrame media={s.media} code={s.code} priority={index === 0} />
        </div>

        <div className={mediaFirst ? "md:order-2" : "md:order-1"}>
          <div className="flex items-baseline gap-3">
            <span className="telemetry text-steel">{String(index + 1).padStart(2, "0")}</span>
            <span className="h-px w-6 bg-ash" />
            <span className="telemetry text-brand">{s.code}</span>
          </div>

          <h2 className="mt-4 font-display text-[clamp(1.5rem,2.6vw,2rem)] font-bold leading-[1.1] text-paper">
            {s.title}
          </h2>

          <p className="text-balance mt-3 text-[1.0625rem] leading-relaxed text-mist">{s.lead}</p>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-smoke">{s.summary}</p>

          <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-y border-ash/60 py-3">
            <span className="tech-label">{s.spec.label}</span>
            <span className="telemetry ml-auto text-[0.8125rem] text-brand">{s.spec.value}</span>
          </div>

          <div className="mt-5">
            <span className="tech-label block">Nerede kullanılır</span>
            <ul className="mt-2.5 flex flex-col gap-1.5">
              {s.useCases.slice(0, 3).map((u) => (
                <li key={u} className="flex gap-2.5 text-[0.875rem] leading-snug text-mist">
                  <span aria-hidden="true" className="mt-[0.4rem] h-1 w-1 shrink-0 rounded-full bg-brand" />
                  {u}
                </li>
              ))}
            </ul>
          </div>

          <Link
            href={`/hizmetler/${s.slug}`}
            data-lidar-target
            className="mt-7 inline-flex items-center gap-2 rounded-full border border-brand/40 px-5 py-2.5
                       font-display text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-brand
                       transition-colors hover:bg-brand hover:text-void
                       outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {s.title} detayları
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section className="mt-24 rounded-2xl border border-brand/30 bg-brand/[0.04] p-8 text-center md:p-12">
      <h2 className="font-display text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold text-paper">
        Sahanız için hangisi doğru?
      </h2>
      <p className="text-balance mx-auto mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-smoke">
        Çoğu işte tek bir yöntem yetmez; hava ve yersel veri birlikte kullanılır.
        Koordinatları ve beklediğiniz doğruluğu paylaşın, uygun kurguyu ve
        tahmini süreyi birlikte çıkaralım.
      </p>
      <Link
        href="/iletisim"
        data-lidar-target
        className="mt-7 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-display text-[0.6875rem]
                   font-bold uppercase tracking-[0.16em] text-void transition-colors hover:bg-brand-bright
                   outline-none focus-visible:ring-2 focus-visible:ring-paper"
      >
        Teklif alın
        <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
