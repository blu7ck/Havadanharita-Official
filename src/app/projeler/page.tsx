import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { getServices } from "@/lib/content/services";
import { getProjects, projectFilters } from "@/lib/content/projects";
import { ProjectExplorer } from "./ProjectExplorer";

export const metadata: Metadata = {
  title: "Örnek Projeler",
  description:
    "Türkiye genelinde tamamlanan havadan haritalama, LiDAR tarama, batimetri ve 3B modelleme işlerinden örnekler. Bir bölümü tarayıcıdan doğrudan incelenebiliyor.",
  alternates: { canonical: "/projeler" },
};

/**
 * Proje listesi.
 *
 * Onceki hali sehir sehir gruplu bir dokumdu; bir ziyaretci "benim isime
 * benzer is var mi" sorusunu ancak butun sayfayi okuyarak cevaplayabiliyordu.
 * Yeni yapi duz bir liste ve uc eksende filtre: yontem, sehir, yil.
 *
 * Her is kendi sayfasini aliyor (/projeler/<slug>). Sebep hem goruntuleyici
 * (CartaX gomme penceresi agir, sayfa basina bir tane) hem de arama: bir
 * is kendi sorgusunu hedefleyen bagimsiz bir sayfa oluyor.
 */
export default async function ProjectsPage() {
  const [services, projects] = await Promise.all([getServices(), getProjects()]);
  const { cities, years } = projectFilters(projects);

  const withViewer = projects.filter((p) => p.cartaxShare).length;

  return (
    <PageShell
      wide
      eyebrow="Örnek Projeler"
      title={
        <>
          {cities.length} şehirde{" "}
          <span className="text-brand">{projects.length} saha çalışması.</span>
        </>
      }
      lead={
        withViewer > 0
          ? `Aşağıdaki liste yürütülen işlerden bir kesittir. ${withViewer} tanesinin verisi tarayıcıdan doğrudan incelenebiliyor — indirme ya da yazılım kurulumu gerekmiyor.`
          : "Aşağıdaki liste yürütülen işlerden bir kesittir. Sektörünüze yakın bir referans arıyorsanız iletişime geçin, benzer ölçekteki çalışmaların detaylarını paylaşalım."
      }
    >
      {/* Suspense YOK: filtre bileseni adres cubugunu baglandiktan sonra
          okuyor, dolayisiyla sunucu render'i tum kartlari uretiyor ve
          hepsi HTML'e giriyor (bkz. ProjectExplorer). */}
      <ProjectExplorer projects={projects} services={services} cities={cities} years={years} />
    </PageShell>
  );
}
