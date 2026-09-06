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

/**
 * Ana sayfanin paylasim karti - TEK KAYNAK.
 *
 * Hem kok layout hem de app/page.tsx kullaniyor. Iki yerde ayri ayri
 * yazildiginda su oldu: ana sayfaya `openGraph.url` eklendi, sayfa kendi
 * `openGraph` blogunu tanimladigi icin kokteki baslik dustu ve kartta
 * yeniden uzun, anahtar kelimeli baslik gorunmeye basladi. Alan alan
 * miras alinmadigi icin blogu yazan her yer basligi da yazmak zorunda.
 */
export const MARKA_KARTI = {
  title: "Havadan Harita",
  description: "Profesyonel Haritalama ve Yazılım Hizmetleri",
} as const;

/**
 * Sabit bir sayfanin metadata'si.
 *
 * NEDEN YARDIMCI: `openGraph` alan alan MIRAS ALINMIYOR - bir sayfa
 * yalnizca `title` ve `description` yazdiginda paylasim karti kok
 * layout'takini oldugu gibi kullaniyor. Sonucu suydu: /hizmetler,
 * /projeler, /iletisim, /referanslar ve /cerez-politikasi WhatsApp veya
 * LinkedIn'de paylasildiginda hepsi ayni genel karti gosteriyordu.
 * Detay sayfalari (/hizmetler/<slug>, /projeler/<slug>) bu bloklari
 * kendi icinde yazdigi icin dogruydu; farki fark etmek zordu.
 *
 * Kart basligindaki "| Havadan Harita" eki kok layout'taki baslik
 * sablonuyla ayni - iki yerde ayri ayri yazilmasin diye burada.
 */
export function sayfaMeta({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  /** Kanonik adres, "/" ile baslar */
  path: string;
}) {
  const kartBaslik = `${title} | Havadan Harita`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: kartBaslik, description, url: absoluteUrl(path) },
    twitter: { title: kartBaslik, description },
  };
}
