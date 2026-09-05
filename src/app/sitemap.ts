import type { MetadataRoute } from "next";
import { getServices } from "@/lib/content/services";

const SITE = "https://havadanharita.com";

/**
 * Site haritasi.
 *
 * Hizmet detay sayfalari katalogdan uretiliyor: services.ts'e yeni bir
 * yontem eklendiginde sayfa, site haritasi ve yapilandirilmis veri
 * kendiliginden olusuyor - elle guncellenecek bir liste yok.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const services = await getServices();

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE}/hizmetler`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE}/projeler`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/referanslar`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/iletisim`, lastModified: now, changeFrequency: "yearly", priority: 0.8 },
  ];

  const servicePages: MetadataRoute.Sitemap = services.map((s) => ({
    url: `${SITE}/hizmetler/${s.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticPages, ...servicePages];
}
