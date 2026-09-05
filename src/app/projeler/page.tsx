import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { cities, totalProjects } from "@/data/cities";
import { getServices } from "@/lib/content/services";

export const metadata: Metadata = {
  title: "Örnek Projeler",
  description:
    "Türkiye genelinde tamamlanan havadan haritalama, LiDAR tarama ve 3B modelleme projelerinden örnekler.",
};

/**
 * Sehir bazli proje listesi. Acilis sayfasindaki harita bu ayni veriyi
 * gosteriyor; buradaki dokum ise paylasilabilir ve indekslenebilir hali.
 * Sehir bagliklari `id` tasidigindan haritadan gelen derin baglantilar
 * (#istanbul gibi) dogru bolume iniyor.
 */
export default async function ProjectsPage() {
  const services = await getServices();

  return (
    <PageShell
      eyebrow="Örnek Projeler"
      title={
        <>
          {cities.length} şehirde <span className="text-brand">{totalProjects} saha çalışması.</span>
        </>
      }
      lead="Aşağıdaki liste yürütülen işlerden bir kesittir. Sektörünüze yakın bir referans arıyorsanız iletişime geçin, benzer ölçekteki çalışmaların detaylarını paylaşalım."
    >
      <div className="mt-12 flex flex-col gap-10">
        {cities.map((city) => (
          <section key={city.id} id={city.id} className="scroll-mt-32">
            <div className="flex items-baseline gap-3 border-b border-ash/60 pb-3">
              <h2 className="font-display text-lg font-bold text-paper">{city.name}</h2>
              <span className="font-mono text-[0.6875rem] tracking-[0.1em] text-steel">
                {city.lat.toFixed(2)}° K · {city.lon.toFixed(2)}° D
              </span>
              <span className="ml-auto font-mono text-[0.6875rem] text-brand">
                {city.projects.length} iş
              </span>
            </div>

            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {city.projects.map((p) => {
                const service = services.find((x) => x.slug === p.serviceSlug);
                return (
                  <li
                    key={p.id}
                    className="rounded-xl border border-ash/60 bg-carbon/60 p-4 transition-colors hover:border-brand/40"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[0.625rem] tracking-[0.12em] text-brand">
                        {service?.code ?? "—"}
                      </span>
                      <span className="font-mono text-[0.625rem] text-steel">{p.year}</span>
                      <span className="ml-auto font-mono text-[0.625rem] text-mist">{p.area}</span>
                    </div>
                    <h3 className="mt-2 text-[0.9375rem] leading-snug text-paper">{p.title}</h3>
                    {service && (
                      <p className="mt-1.5 text-[0.75rem] text-smoke">{service.title}</p>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
