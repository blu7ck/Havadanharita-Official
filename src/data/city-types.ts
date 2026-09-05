/**
 * Saha (sehir) ve proje semasi.
 *
 * Harita uzerindeki tiklanabilir noktalar ve acilan kartin icerigi bu
 * yapiyi kullaniyor. Yonetim paneli (/admin/sahalar) ayni semayi
 * dolduruyor.
 *
 * `media` OPSIYONEL: cogu isin paylasilabilir bir gorseli olmuyor.
 * Yoksa kart yalnizca metinle cikiyor, yer tutucu cerceve cizilmiyor -
 * bir kartta bos cerceve, eksiklik gibi gorunur.
 */
export type ProjectMedia = {
  kind: "image" | "video";
  src: string;
  /** Video icin ilk kare */
  poster?: string;
  /** Erisilebilirlik icin zorunlu */
  alt: string;
};

export type Project = {
  id: string;
  /** URL parcasi: /projeler/<slug>. Bos ise detay sayfasi yok. */
  slug: string;
  title: string;
  /** Tek cumle: kartta ve arama sonucunda gorunur */
  summary: string;
  /** Detay sayfasinin govdesi - bos satirla ayrilmis paragraflar */
  description: string;
  /** Hangi yontemle yapildi - hizmet katalogundaki slug */
  serviceSlug: string;
  /** Isi yaptiran kurum. Bos birakilabilir: her is paylasilabilir degil. */
  client?: string;
  year: number | null;
  /** Isin olcegi - kartta one cikan deger ("1.240 ha", "72 km hat") */
  area: string;
  media?: ProjectMedia;
  /**
   * CartaX gomme kimligi/linki. Varsa proje sayfasinda 3B goruntuleyici
   * cizilir (bkz. components/cartax/CartaXEmbed).
   *
   * Veritabaninda kolon adi `cartax_share`; icerik katmani camelCase'e
   * ceviriyor - bu tipteki diger alanlarla tutarli kalsin diye.
   */
  cartaxShare?: string;
};

export type City = {
  id: string;
  /** Filtre parcasi: /projeler?sehir=gaziantep */
  slug: string;
  name: string;
  lat: number;
  lon: number;
  projects: Project[];
};
