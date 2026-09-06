import type { MetadataRoute } from "next";
import { SITE_URL, absoluteUrl } from "@/lib/site";

/**
 * Tarayici yonergeleri.
 *
 * Uretken arama motorlarinin tarayicilari (GPTBot, PerplexityBot, ...)
 * bilincli olarak engellenmiyor: bu sitenin isi bir hizmeti anlatmak ve
 * o anlatimin alintilanmasi kazanc. Engellenen tek yer, yonetim paneli.
 *
 * Ayrica /llms.txt duyuruluyor: sitemap "hangi URL'ler var" der, llms.txt
 * "hangi sayfa neyi cevapliyor" der. Henuz robots.txt'te standart bir
 * alani olmadigi icin yorum satiri olarak ekleniyor - okuyan arac
 * bulabilsin, okumayan da bozulmasin.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_URL,
  };
}
