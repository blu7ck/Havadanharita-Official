import type { MetadataRoute } from "next";

/**
 * Tarayici yonergeleri.
 *
 * Uretken arama motorlarinin tarayicilari (GPTBot, PerplexityBot, ...)
 * bilincli olarak engellenmiyor: bu sitenin isi bir hizmeti anlatmak ve
 * o anlatimin alintilanmasi kazanc. Engellenen tek yer, ileride gelecek
 * yonetim paneli.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }],
    sitemap: "https://havadanharita.com/sitemap.xml",
    host: "https://havadanharita.com",
  };
}
