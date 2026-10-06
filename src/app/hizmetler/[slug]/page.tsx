import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { ServiceFrame } from "@/components/services/ServiceFrame";
import { JsonLd } from "@/components/seo/JsonLd";
import { orgRef, organizationNode, partnerNodes } from "@/lib/structured-data";
import { partnersForService, type Partner } from "@/data/partners";
import { getPartners } from "@/lib/content/partners";
import type { Service } from "@/data/service-types";
import type { City } from "@/data/city-types";
import { getServices, getServiceBySlug } from "@/lib/content/services";
import { getCities } from "@/lib/content/cities";
import { company } from "@/data/company";
import { SITE_URL } from "@/lib/site";

/**
 * Hizmet detay sayfasi.
 *
 * Katalogdaki her yontem burada kendi URL'sini aliyor. Sebep hem okuyucu
 * hem arama tarafinda: "batimetrik haritalama" arayan biri 10 hizmetin
 * sikistigi bir sayfaya degil, yalnizca o yontemi anlatan bir sayfaya
 * geliyor.
 *
 * Sayfa duzeni bilincli olarak bir yapiya oturuyor - tanim, surec,
 * kullanim, teknik ayrinti, soru-cevap. Uretken arama motorlari bir
 * kaynagi alintilarken bu bolumlenmeyi ariyor; ayni yapi insan okuyucu
 * icin de sayfayi taranabilir kiliyor.
 */

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return {};

  return {
    title: service.title,
    description: service.summary,
    alternates: { canonical: `/hizmetler/${service.slug}` },
    openGraph: {
      type: "article",
      title: `${service.title} | Havadan Harita`,
      description: service.summary,
      url: `/hizmetler/${service.slug}`,
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [services, cities, allPartners] = await Promise.all([
    getServices(),
    getCities(),
    getPartners(),
  ]);
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();

  const i = services.findIndex((s) => s.slug === service.slug);
  const prev = services[(i - 1 + services.length) % services.length];
  const next = services[(i + 1) % services.length];

  /* Bu yontemin gectigi sahalar - harita verisiyle ayni kaynaktan. */
  const relatedCities = cities.filter((c) => c.projects.some((p) => p.serviceSlug === service.slug));

  /* Bu hizmete bagli is ortaklari - veride tanimli (bkz. data/partners.ts). */
  const partners = partnersForService(service.slug, allPartners);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Service",
              "@id": `${SITE_URL}/hizmetler/${service.slug}#service`,
              name: service.title,
              serviceType: service.title,
              description: service.summary,
              url: `${SITE_URL}/hizmetler/${service.slug}`,
              provider: orgRef,
              areaServed: { "@type": "Country", name: "Türkiye" },
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: `${service.title} çıktıları`,
                itemListElement: service.outputs.map((o) => ({
                  "@type": "Offer",
                  itemOffered: { "@type": "Service", name: o },
                })),
              },
            },
            organizationNode(),
            ...partners.flatMap(partnerNodes),
            {
              "@type": "FAQPage",
              "@id": `${SITE_URL}/hizmetler/${service.slug}#faq`,
              mainEntity: service.faq.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Hizmetlerimiz",
                  item: `${SITE_URL}/hizmetler`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: service.title,
                  item: `${SITE_URL}/hizmetler/${service.slug}`,
                },
              ],
            },
          ],
        }}
      />

      <PageShell
        wide
        eyebrow={
          <span className="flex items-center gap-2">
            <Link
              href="/hizmetler"
              data-lidar-target
              className="transition-colors hover:text-brand outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Hizmetlerimiz
            </Link>
            <span aria-hidden="true" className="text-steel">
              /
            </span>
            <span className="text-brand">{service.code}</span>
          </span>
        }
        title={service.title}
        lead={service.lead}
      >
        <div className="mt-12">
          <ServiceFrame
            media={service.media}
            code={service.code}
            ratio="16/9"
            priority
            caption
            sizes="(min-width: 1152px) 1104px, 100vw"
          />
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-14">
          <div className="min-w-0">
            <Intro paragraphs={service.intro} />
            <Steps steps={service.steps} />
            <UseCases items={service.useCases} />
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <SpecCard service={service} />
            <SideCta title={service.title} />
          </aside>
        </div>

        <Faq items={service.faq} title={service.title} />

        {relatedCities.length > 0 && <RelatedFields cities={relatedCities} />}

        {partners.length > 0 && <ServicePartners list={partners} />}

        <ServiceNav prev={prev} next={next} />
      </PageShell>
    </>
  );
}

type Svc = Service;

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display text-[1.375rem] font-bold leading-tight text-paper">{children}</h2>
  );
}

function Intro({ paragraphs }: { paragraphs: string[] }) {
  return (
    <section>
      <div className="flex flex-col gap-4">
        {paragraphs.map((p, i) => (
          <p
            key={i}
            className={
              i === 0
                ? "text-[1.0625rem] leading-relaxed text-mist"
                : "text-[0.9375rem] leading-relaxed text-smoke"
            }
          >
            {p}
          </p>
        ))}
      </div>
    </section>
  );
}

function Steps({ steps }: { steps: Svc["steps"] }) {
  return (
    <section className="mt-14">
      <SectionHeading>Süreç nasıl işliyor</SectionHeading>
      <ol className="mt-6 flex flex-col">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-5 border-t border-ash/60 py-5 first:border-t-0 first:pt-0">
            <span className="telemetry mt-1 shrink-0 text-brand">{String(i + 1).padStart(2, "0")}</span>
            <div className="min-w-0">
              <h3 className="font-display text-[0.9375rem] font-semibold text-paper">{s.title}</h3>
              <p className="mt-1.5 text-[0.875rem] leading-relaxed text-smoke">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function UseCases({ items }: { items: string[] }) {
  return (
    <section className="mt-14">
      <SectionHeading>Tipik kullanım alanları</SectionHeading>
      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {items.map((u) => (
          <li
            key={u}
            className="flex gap-2.5 rounded-lg border border-ash/60 bg-carbon/50 px-3.5 py-3
                       text-[0.875rem] leading-snug text-mist"
          >
            <span aria-hidden="true" className="mt-[0.4rem] h-1 w-1 shrink-0 rounded-full bg-brand" />
            {u}
          </li>
        ))}
      </ul>
    </section>
  );
}

function SpecCard({ service: s }: { service: Svc }) {
  return (
    <div className="rounded-2xl border border-ash/70 bg-carbon/60 p-5">
      <div className="border-b border-ash/60 pb-4">
        <span className="tech-label block">{s.spec.label}</span>
        <span className="telemetry mt-1.5 block text-[1.125rem] text-brand">{s.spec.value}</span>
      </div>

      {/* One cikan olcu ustte zaten duruyor; tabloda ikinci kez yazilmiyor. */}
      <dl className="mt-4 flex flex-col gap-3">
        {s.details
          .filter((d) => d.label !== s.spec.label)
          .map((d) => (
            <div key={d.label}>
              <dt className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-steel">{d.label}</dt>
              <dd className="mt-0.5 text-[0.8125rem] leading-snug text-mist">{d.value}</dd>
            </div>
          ))}
      </dl>

      <div className="mt-5 border-t border-ash/60 pt-4">
        <span className="tech-label block">Teslim edilenler</span>
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {s.outputs.map((o) => (
            <li
              key={o}
              className="rounded-full border border-ash/70 px-2.5 py-1 text-[0.6875rem] leading-tight text-mist"
            >
              {o}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SideCta({ title }: { title: string }) {
  return (
    <div className="mt-4 rounded-2xl border border-brand/30 bg-brand/[0.04] p-5">
      <p className="text-[0.875rem] leading-relaxed text-mist">
        {title} sahanız için uygun mu, birlikte değerlendirelim.
      </p>
      <Link
        href="/iletisim"
        data-lidar-target
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand px-5 py-2.5
                   font-display text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-void
                   transition-colors hover:bg-brand-bright outline-none focus-visible:ring-2 focus-visible:ring-paper"
      >
        Teklif alın
        <span aria-hidden="true">→</span>
      </Link>
      <a
        href={`tel:${company.phone.href.replace("tel:", "")}`}
        data-lidar-target
        className="telemetry mt-3 block text-center text-smoke transition-colors hover:text-brand
                   outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        {company.phone.display}
      </a>
    </div>
  );
}

function Faq({ items, title }: { items: Svc["faq"]; title: string }) {
  return (
    <section className="mt-16 border-t border-ash/60 pt-12">
      <SectionHeading>{title} hakkında sık sorulanlar</SectionHeading>
      {/* details/summary: JS'siz calisiyor, klavyeyle geziliyor ve icerik
          kapaliyken de DOM'da - arama motoru tamamini goruyor. */}
      <div className="mt-6 flex flex-col">
        {items.map((f) => (
          <details key={f.q} className="group border-b border-ash/60 py-4">
            <summary
              data-lidar-target
              className="flex cursor-pointer list-none items-start gap-4 text-[0.9375rem] font-medium leading-snug
                         text-paper transition-colors hover:text-brand outline-none focus-visible:ring-2
                         focus-visible:ring-brand [&::-webkit-details-marker]:hidden"
            >
              {f.q}
              <span
                aria-hidden="true"
                className="ml-auto mt-0.5 shrink-0 text-brand transition-transform duration-200 group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="mt-3 max-w-3xl text-[0.875rem] leading-relaxed text-smoke">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function RelatedFields({ cities: list }: { cities: City[] }) {
  return (
    <section className="mt-16">
      <SectionHeading>Bu yöntemin kullanıldığı sahalar</SectionHeading>
      <ul className="mt-5 flex flex-wrap gap-2">
        {list.map((c) => (
          <li key={c.id}>
            <Link
              href={`/projeler?sehir=${c.slug}`}
              data-lidar-target
              className="group inline-flex items-baseline gap-2 rounded-full border border-ash/70 bg-carbon/60 px-3.5 py-2
                         transition-colors hover:border-brand/50 hover:bg-graphite
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <span className="text-[0.8125rem] text-mist group-hover:text-paper">{c.name}</span>
              <span className="telemetry text-steel">
                {c.lat.toFixed(1)}° K · {c.lon.toFixed(1)}° D
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Bu hizmetin is ortagi.
 *
 * Yalnizca veride bagli ortak varsa ciziliyor (bkz. data/partners.ts
 * `serviceSlug`). Slug'a gore ozel durum yazilmadi - iliski veride
 * duruyor, yarin baska bir hizmete baska bir ortak baglanabilir.
 *
 * Baglantilar `nofollow` TASIMIYOR ve tasimamali: bunlar para karsiligi
 * degil, gercekten calisilan bir firmanin ve o isbirliginde kullanilan
 * urunun adresi. Sayfanin metni zaten bastan sona bu urunu anlatiyor;
 * adresini vermemek okuyucuyu eksik birakiyordu.
 */
function ServicePartners({ list }: { list: Partner[] }) {
  return (
    <section className="mt-16 border-t border-ash/60 pt-12">
      <SectionHeading>Bu hizmetin iş ortağı</SectionHeading>

      <div className="mt-6 flex flex-col gap-4">
        {list.map((p) => (
          <div key={p.id} className="rounded-2xl border border-ash/70 bg-carbon/60 p-6">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <Image
                src={p.logo.src}
                alt={p.name}
                width={p.logo.width}
                height={p.logo.height}
                className="h-7 w-auto object-contain"
              />
              {p.website && (
                <a
                  href={p.website}
                  target="_blank"
                  rel="noreferrer noopener"
                  data-lidar-target
                  className="text-[0.8125rem] text-brand transition-colors hover:text-brand-bright
                             outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {p.website.replace(/^https?:\/\//, "")} <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>

            <p className="mt-4 text-[0.9375rem] leading-relaxed text-mist">{p.role}</p>

            {p.product && (
              <div className="mt-5 border-t border-ash/60 pt-5">
                <Image
                  src="/brand/cartax-logo-signature.png"
                  alt={p.product.name}
                  width={1016}
                  height={300}
                  className="h-7 w-auto object-contain object-left"
                />
                <p className="mt-2 text-[0.875rem] leading-relaxed text-smoke">
                  {p.product.description}
                </p>
                <a
                  href={p.product.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  data-lidar-target
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-cartax/50 px-5 py-2.5
                             font-display text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-cartax
                             transition-colors hover:bg-cartax hover:text-void
                             outline-none focus-visible:ring-2 focus-visible:ring-cartax"
                >
                  {p.product.name}&apos;i inceleyin
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function ServiceNav({ prev, next }: { prev: Svc; next: Svc }) {
  return (
    <nav aria-label="Diğer hizmetler" className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-ash/60 bg-ash/60 sm:grid-cols-2">
      <Link
        href={`/hizmetler/${prev.slug}`}
        data-lidar-target
        className="group bg-carbon/70 p-5 transition-colors hover:bg-graphite
                   outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <span className="tech-label block text-[0.6875rem]">← Önceki</span>
        <span className="mt-1.5 block font-display text-[0.9375rem] font-semibold text-paper">{prev.title}</span>
        <span className="mt-1 block text-[0.8125rem] leading-snug text-smoke">{prev.lead}</span>
      </Link>
      <Link
        href={`/hizmetler/${next.slug}`}
        data-lidar-target
        className="group bg-carbon/70 p-5 text-right transition-colors hover:bg-graphite
                   outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <span className="tech-label block text-[0.6875rem]">Sonraki →</span>
        <span className="mt-1.5 block font-display text-[0.9375rem] font-semibold text-paper">{next.title}</span>
        <span className="mt-1 block text-[0.8125rem] leading-snug text-smoke">{next.lead}</span>
      </Link>
    </nav>
  );
}
