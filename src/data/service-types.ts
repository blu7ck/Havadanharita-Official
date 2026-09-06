/**
 * Hizmet semasi.
 *
 * Sema iki hedefe birden hizmet ediyor:
 *
 * 1) Sunum — /hizmetler sayfasi her hizmeti tam genislikte, medyasiyla
 *    birlikte gosteriyor. Bunun icin `media` ve `lead` alanlari var.
 *
 * 2) Arama ve uretken arama (SEO/GEO) — her hizmetin kendi sayfasi var
 *    (/hizmetler/<slug>). Uretken arama motorlari bir sayfayi alintilarken
 *    tanim, adim adim surec ve soru-cevap yapisini ariyor; `intro`,
 *    `steps`, `useCases` ve `faq` tam olarak bunun icin. `faq` ayrica
 *    FAQPage yapilandirilmis verisine donusuyor.
 *
 * Admin panel bu semayi yonetecek: hizmet metinleri, medya dosyalari ve
 * haritada hangi sahaya bagli olduklari oradan girilecek.
 */

export type ServiceMedia = {
  kind: "image" | "video";
  /** public/ altindaki yol. Bos birakilirsa yer tutucu cerceve cizilir. */
  src?: string;
  /** Video icin ilk kare */
  poster?: string;
  /** Gorsel aciklamasi - erisilebilirlik ve gorsel aramasi icin zorunlu */
  alt: string;
};

export type Service = {
  slug: string;
  /** Haritada ve teknik etiketlerde kullanilan uc harfli kod */
  code: string;
  title: string;
  /** Kartlarda ve listelerde gorunen tek cumlelik ozet */
  summary: string;
  /** Sunum bolumunde basligin altinda duran kisa giris */
  lead: string;
  /** Detay sayfasindaki uzun anlatim - paragraf dizisi */
  intro: string[];
  /** Isin nasil yurudugu; detay sayfasinda numarali akis */
  steps: { title: string; body: string }[];
  /** Bu yontemin tipik kullanildigi durumlar */
  useCases: string[];
  /** Musteriye anlam ifade eden somut ciktilar */
  outputs: string[];
  /** Bu sektorde ikna edici olan sey hassasiyet */
  spec: { label: string; value: string };
  /** Teknik ayrintilar tablosu */
  details: { label: string; value: string }[];
  /** Soru-cevap; uretken aramanin en cok alinti yaptigi bicim */
  faq: { q: string; a: string }[];
  /** Harita isaretinin sembolu (24x24 viewBox, stroke) */
  icon: string;
  media: ServiceMedia;
  /** Ana sayfadaki harita lejantinda gorunsun mu.
      Yayin durumundan BAGIMSIZ: sayfasi yayinda olan bir hizmetin
      lejantta yer almamasi mesru (lejant on kalem tasidiginda
      okunmaz hale geliyor). Tanimsizsa gorunur sayiliyor - eski
      kayitlar ve yerel yedek veri icin. */
  showInLegend?: boolean;
};
