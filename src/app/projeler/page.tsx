import type { Metadata } from "next";
import { sayfaMeta } from "@/lib/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { itemListGraph } from "@/lib/structured-data";
import { PageShell } from "@/components/layout/PageShell";
import { getServices } from "@/lib/content/services";
import { getProjects, projectFilters } from "@/lib/content/projects";
import { ProjectExplorer } from "./ProjectExplorer";

/* 155 karakterin altinda tutuldu - fazlasini Google kesiyor. */
export const metadata: Metadata = sayfaMeta({
  title: "Örnek Projeler",
  description:
    "Türkiye genelinde tamamlanan havadan haritalama, LiDAR tarama, batimetri ve 3B modelleme işleri. Bir bölümü tarayıcıdan doğrudan incelenebiliyor.",
  path: "/projeler",
});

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
  const { cities } = projectFilters(projects);

  const withViewer = projects.filter((p) => p.cartaxShare).length;

  /* Panelde hic saha yoksa sayfa "0 sehirde 0 saha calismasi" demek
     yerine durumu duz bir cumleyle soyluyor; filtre kutulari da
     basilmiyor, secenegi olmayan uc filtre bozuk gorunuyor. */
  const empty = projects.length === 0;

  /* Yalnizca kendi sayfasi OLAN isler listeleniyor: adresi olmayan bir
     kayda ItemList icinde yer vermek olmayan bir sayfaya isaret etmek
     olurdu. */
  const routable = projects.filter((p) => p.slug);

  return (
    <>
      {/* Adresi olan isler bir ItemList: liste sayfasinin gezinti degil
          icerik oldugunu, her ogenin kendi sayfasi bulundugunu soyluyor. */}
      {routable.length > 0 && (
        <JsonLd
          data={itemListGraph({
            id: "/projeler",
            name: "Havadan Harita örnek projeleri",
            items: routable.map((p) => ({ url: `/projeler/${p.slug}`, name: p.title })),
          })}
        />
      )}

      <PageShell
        wide
        eyebrow="Örnek Projeler"
        title={
          empty ? (
            <>
              Saha çalışmalarımız <span className="text-brand">yakında burada.</span>
            </>
          ) : (
            <>
              {cities.length} şehirde{" "}
              <span className="text-brand">{projects.length} saha çalışması.</span>
            </>
          )
        }
        lead={
          empty
            ? "Tamamlanan işler yayına alındıkça bu listede yer alacak. Sektörünüze yakın bir referans arıyorsanız iletişime geçin, benzer ölçekteki çalışmaların detaylarını paylaşalım."
            : withViewer > 0
              ? `Aşağıdaki liste yürütülen işlerden bir kesittir. ${withViewer} tanesinin verisi tarayıcıdan doğrudan incelenebiliyor — indirme ya da yazılım kurulumu gerekmiyor.`
              : "Aşağıdaki liste yürütülen işlerden bir kesittir. Sektörünüze yakın bir referans arıyorsanız iletişime geçin, benzer ölçekteki çalışmaların detaylarını paylaşalım."
        }
      >
        {/* Suspense YOK: filtre bileseni adres cubugunu baglandiktan sonra
            okuyor, dolayisiyla sunucu render'i tum kartlari uretiyor ve
            hepsi HTML'e giriyor (bkz. ProjectExplorer). */}
        {!empty && <ProjectExplorer projects={projects} services={services} cities={cities} />}
      </PageShell>
    </>
  );
}
