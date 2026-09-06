import type { MetadataRoute } from "next";
import { getServices } from "@/lib/content/services";
import { getRoutableProjects } from "@/lib/content/projects";
import { SITE_URL as SITE } from "@/lib/site";



/**
 * Site haritasi.
 *
 * Hizmet detay sayfalari katalogdan uretiliyor: services.ts'e yeni bir
 * yontem eklendiginde sayfa, site haritasi ve yapilandirilmis veri
 * kendiliginden olusuyor - elle guncellenecek bir liste yok.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [services, projects] = await Promise.all([getServices(), getRoutableProjects()]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE}/hizmetler`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE}/projeler`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/referanslar`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/iletisim`, lastModified: now, changeFrequency: "yearly", priority: 0.8 },
    { url: `${SITE}/cerez-politikasi`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  const servicePages: MetadataRoute.Sitemap = services.map((s) => ({
    url: `${SITE}/hizmetler/${s.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  /* Adresi olmayan proje detay sayfasi almiyor, site haritasina da
     girmiyor - var olmayan bir URL'yi bildirmek 404 uretir. */
  const projectPages: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${SITE}/projeler/${p.slug}`,
    lastModified: now,
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  return [...staticPages, ...servicePages, ...projectPages];
}
