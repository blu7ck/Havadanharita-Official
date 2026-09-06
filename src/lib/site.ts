/**
 * Sitenin kanonik adresi — TEK KAYNAK.
 *
 * Yayinda apex (havadanharita.com) 308 ile www'ya yonleniyor, dolayisiyla
 * kanonik surum WWW'LU olan. Kanonik etiketler, site haritasi, robots ve
 * tum yapilandirilmis veri bu adresi kullanmak zorunda: apex yazilirsa her
 * canonical fazladan bir yonlendirme adimi eder ve iki surum arasinda
 * arama sinyali bolunur.
 *
 * Daha once bu adres yirmi ayri dosyada sabit olarak duruyordu; alan adi
 * kararindan sonra hepsini tek tek bulmak gerekti. Bir daha gerekmesin
 * diye buraya toplandi.
 */
export const SITE_URL = "https://www.havadanharita.com";

/** Yapilandirilmis veri ve site haritasi icin mutlak adres uretir. */
export function absoluteUrl(path = "/"): string {
  if (!path || path === "/") return SITE_URL;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
