import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { orgRef, organizationNode } from "@/lib/structured-data";
import { CartaXEmbed } from "@/components/cartax/CartaXEmbed";
import { getRoutableProjects, getProjectBySlug } from "@/lib/content/projects";
import { getServices } from "@/lib/content/services";
import { company } from "@/data/company";
import { SITE_URL } from "@/lib/site";

/**
 * Proje detay sayfasi.
 *
 * Ucu bir arada: isin kunyesi, CartaX goruntuleyicisi ve anlatim.
 * Goruntuleyici sayfanin ustunde duruyor cunku bu sayfanin varlik sebebi o
 * - ziyaretci veriyi indirmeden, yazilim kurmadan donduruyor.
 *
 * Gomme kodu bos olan projede bilesen hicbir sey cizmiyor; sayfa yine de
 * gecerli, sadece goruntuleyicisiz.
 */

export async function generateStaticParams() {
  const projects = await getRoutableProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return {};

  const description =
    project.summary ||
    `${project.city.name} bölgesinde yürütülen ${project.title.toLowerCase()} çalışması.`;

  return {
    title: project.title,
    description,
    alternates: { canonical: `/projeler/${project.slug}` },
    openGraph: {
      type: "article",
      title: `${project.title} | Havadan Harita`,
      description,
      url: `/projeler/${project.slug}`,
      images: project.media?.kind === "image" && project.media.src ? [project.media.src] : undefined,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, services] = await Promise.all([getProjectBySlug(slug), getServices()]);
  if (!project || !project.slug) notFound();

  const service = services.find((s) => s.slug === project.serviceSlug);
  const paragraphs = project.description
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CreativeWork",
              "@id": `${SITE_URL}/projeler/${project.slug}#work`,
              name: project.title,
              description: project.summary || project.title,
              url: `${SITE_URL}/projeler/${project.slug}`,
              ...(project.year !== null ? { dateCreated: String(project.year) } : {}),
              creator: orgRef,
              /* Isin kimin icin yapildigi. Kurum adi sayfada zaten
                 yaziyor ama makine tarafinda karsiligi yoktu; "hangi
                 belediyelerle calisilmis" sorusunun cevabi bu alan. */
              ...(project.client
                ? { sponsor: { "@type": "Organization", name: project.client } }
                : {}),
              /* Coğrafi kapsam bu is icin anlamli bir isaretleme: harita
                 uretimi mekana bagli bir cikti. */
              spatialCoverage: {
                "@type": "Place",
                name: project.city.name,
                geo: {
                  "@type": "GeoCoordinates",
                  latitude: project.city.lat,
                  longitude: project.city.lon,
                },
              },
              ...(service
                ? {
                    about: {
                      "@type": "Service",
                      name: service.title,
                      url: `${SITE_URL}/hizmetler/${service.slug}`,
                    },
                  }
                : {}),
            },
            /* Kurulusun tam tanimi: `creator` yalnizca kimlige referans
               veriyor, tanim grafikte bir kez bulunmali. */
            organizationNode(),
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Örnek Projeler",
                  item: `${SITE_URL}/projeler`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: project.title,
                  item: `${SITE_URL}/projeler/${project.slug}`,
                },
              ],
            },
          ],
        }}
      />

      <PageShell
        wide
        eyebrow={
          <span className="flex flex-wrap items-center gap-2">
            <Link
              href="/projeler"
              data-lidar-target
              className="transition-colors hover:text-brand outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Örnek Projeler
            </Link>
            <span aria-hidden="true" className="text-steel">
              /
            </span>
            <Link
              href={`/projeler?sehir=${project.city.slug}`}
              data-lidar-target
              className="text-brand transition-colors hover:text-brand-bright
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {project.city.name}
            </Link>
          </span>
        }
        title={project.title}
        lead={project.summary || undefined}
      >
        {/* Kunye seridi */}
        <dl className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-ash/60 bg-ash/60 sm:grid-cols-4">
          <Fact label="Yöntem">
            {service ? (
              <Link
                href={`/hizmetler/${service.slug}`}
                data-lidar-target
                className="text-brand transition-colors hover:text-brand-bright
                           outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {service.title}
              </Link>
            ) : (
              "—"
            )}
          </Fact>
          <Fact label="Konum">{project.city.name}</Fact>
          <Fact label="Yıl">{project.year !== null ? String(project.year) : "—"}</Fact>
          <Fact label="Ölçek">{project.area || "—"}</Fact>
        </dl>

        {project.client && (
          <p className="mt-4 text-[0.875rem] text-smoke">
            <span className="tech-label mr-2">Kurum</span>
            <span className="text-mist">{project.client}</span>
          </p>
        )}

        {/* Goruntuleyici - sayfanin sebebi */}
        {project.cartaxShare && (
          <section className="mt-10">
            <CartaXEmbed share={project.cartaxShare} title={project.title} height={560} />
            <p className="mt-2.5 text-[0.75rem] leading-relaxed text-steel">
              Veri tarayıcı üzerinde açılıyor; döndürebilir, yakınlaşabilir ve ölçüm
              alabilirsiniz. İndirme ya da yazılım kurulumu gerekmiyor.
            </p>
          </section>
        )}

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14">
          <div className="min-w-0">
            {paragraphs.length > 0 ? (
              <div className="flex flex-col gap-4">
                {paragraphs.map((text, i) => (
                  <p
                    key={i}
                    className={
                      i === 0
                        ? "text-[1.0625rem] leading-relaxed text-mist"
                        : "text-[0.9375rem] leading-relaxed text-smoke"
                    }
                  >
                    {text}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-[0.9375rem] leading-relaxed text-smoke">
                Bu çalışmanın ayrıntıları paylaşılmadı. Benzer ölçekte bir iş için
                değerlendirme isterseniz iletişime geçin.
              </p>
            )}

            {project.media && (
              <figure className="mt-8">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-ash/70 bg-carbon">
                  {project.media.kind === "video" ? (
                    <video
                      src={project.media.src}
                      poster={project.media.poster}
                      muted
                      loop
                      autoPlay
                      playsInline
                      preload="metadata"
                      aria-label={project.media.alt}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Image
                      src={project.media.src}
                      alt={project.media.alt}
                      fill
                      sizes="(min-width: 1152px) 46rem, 100vw"
                      className="object-cover"
                    />
                  )}
                </div>
                <figcaption className="mt-2.5 text-[0.75rem] leading-relaxed text-steel">
                  {project.media.alt}
                </figcaption>
              </figure>
            )}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            {service && (
              <div className="rounded-2xl border border-ash/70 bg-carbon/60 p-5">
                <span className="tech-label block">Kullanılan yöntem</span>
                <h2 className="mt-1.5 font-display text-[1rem] font-semibold text-paper">
                  {service.title}
                </h2>
                <p className="mt-2 text-[0.8125rem] leading-relaxed text-smoke">{service.lead}</p>
                <Link
                  href={`/hizmetler/${service.slug}`}
                  data-lidar-target
                  className="mt-4 inline-flex items-center gap-1.5 text-[0.8125rem] text-brand
                             transition-colors hover:text-brand-bright
                             outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  Yöntemin ayrıntıları
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            )}

            <div className="mt-4 rounded-2xl border border-brand/30 bg-brand/[0.04] p-5">
              <p className="text-[0.875rem] leading-relaxed text-mist">
                Benzer bir saha için değerlendirme mi gerekiyor?
              </p>
              <Link
                href="/iletisim"
                data-lidar-target
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand
                           px-5 py-2.5 font-display text-[0.6875rem] font-bold uppercase tracking-[0.16em]
                           text-void transition-colors hover:bg-brand-bright
                           outline-none focus-visible:ring-2 focus-visible:ring-paper"
              >
                Teklif alın
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </aside>
        </div>

        <div className="mt-14 border-t border-ash/60 pt-6">
          <Link
            href={`/projeler?sehir=${project.city.slug}`}
            data-lidar-target
            className="text-[0.8125rem] text-smoke transition-colors hover:text-brand
                       outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            ← {project.city.name} bölgesindeki diğer işler
          </Link>
        </div>
      </PageShell>
    </>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-carbon/70 px-4 py-3.5">
      <dt className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-steel">
        {label}
      </dt>
      <dd className="mt-1 text-[0.875rem] leading-snug text-mist">{children}</dd>
    </div>
  );
}
