/**
 * Saha formunun veri bicimi ve bos kayit fabrikalari.
 *
 * Sunucu tarafindan AYRI tutuluyor: form bir istemci bileseni ve
 * `emptyProject()` gibi degerleri cagiriyor. Bunlar admin-cities.ts
 * icinde dururken o dosyanin "server-only" isareti istemci paketine
 * siziyor ve derleme kiriliyordu. Tipler ve saf fabrikalar burada,
 * veritabanina dokunan her sey orada.
 */

export type ProjectDraft = {
  /** null = yeni satir, henuz veritabaninda yok */
  id: string | null;
  /** /projeler/<slug>. Bos birakilirsa kaydederken basliktan uretilir. */
  slug: string;
  title: string;
  /** Tek cumle - kartta ve arama sonucunda */
  summary: string;
  /** Detay sayfasinin govdesi */
  description: string;
  serviceId: string | null;
  client: string;
  /** Serbest metin; kaydederken sayiya cevriliyor */
  year: string;
  area: string;
  /** Bos src = medya yok. Opsiyonel alan. */
  media: { kind: "image" | "video"; src: string; poster: string; alt: string };
  /** CartaX paylasim linki / gomme kodu / kimligi. Bos = goruntuleyici yok. */
  cartaxShare: string;
  published: boolean;
};

export type CityDraft = {
  id: string | null;
  slug: string;
  name: string;
  /* Koordinatlar metin olarak tutuluyor: sayi input'u yazim sirasindaki
     ara durumlari ("38.", "-") kabul etmiyor ve imleci ziplatiyor. */
  lat: string;
  lon: string;
  published: boolean;
  projects: ProjectDraft[];
};

export type CitySummary = {
  id: string;
  slug: string;
  name: string;
  published: boolean;
  projectCount: number;
  mediaCount: number;
};

/** Proje formundaki yontem listesi. */
export type ServiceOption = { id: string; code: string; title: string };

export function emptyProject(): ProjectDraft {
  return {
    id: null,
    slug: "",
    title: "",
    summary: "",
    description: "",
    serviceId: null,
    client: "",
    year: "",
    area: "",
    media: { kind: "image", src: "", poster: "", alt: "" },
    cartaxShare: "",
    published: true,
  };
}

export function emptyCity(): CityDraft {
  return {
    id: null,
    slug: "",
    name: "",
    lat: "",
    lon: "",
    published: false,
    projects: [],
  };
}
