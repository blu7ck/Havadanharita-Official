/**
 * Saha ve proje YEDEK verisi.
 *
 * Gercek kayitlar artik veritabaninda ve /admin/sahalar uzerinden
 * yonetiliyor. Bu dosya yalnizca yedek: Supabase erisilemez oldugunda
 * veya tablo bosken site bu icerikle ayakta kaliyor.
 *
 * DIKKAT: Buradaki proje kayitlari YER TUTUCUDUR - gercek is gecmisi
 * degil. Panelden gercek kayitlar girildikten sonra bu dosyanin tek
 * islevi "veritabani gitse bile site coksun istemiyoruz" olacak.
 */
import type { City, Project } from "./city-types";

export type { City, Project, ProjectMedia } from "./city-types";

/* Yedek kayitlarda adres/ozet elle yazilmiyor; asagidaki donusum
   uretiyor. Kural, migration'daki SQL uretimiyle BIREBIR ayni olmali -
   aksi halde yedege dusuldugunde /projeler/<slug> adresleri
   veritabanindakinden farkli cikar ve baglantilar kirilir. */
type RawProject = Omit<Project, "slug" | "summary" | "description">;
type RawCity = Omit<City, "projects"> & { projects: RawProject[] };

const TR_MAP: Record<string, string> = {
  Ç: "c", Ğ: "g", İ: "i", I: "i", Ö: "o", Ş: "s", Ü: "u",
  ç: "c", ğ: "g", ı: "i", i: "i", ö: "o", ş: "s", ü: "u",
};

function slugify(input: string): string {
  return input
    .replace(/[ÇĞİIÖŞÜçğıiöşü]/g, (ch) => TR_MAP[ch] ?? ch)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const rawCities: RawCity[] = [
  {
    id: "canakkale", slug: "canakkale", name: "Çanakkale", lat: 40.1553, lon: 26.4142,
    projects: [
      { id: "cnk-1", title: "Boğaz kıyı şeridi ortofoto çalışması", serviceSlug: "fotogrametrik-haritalama", year: 2024, area: "1.240 ha" },
      { id: "cnk-2", title: "Orman içi zemin modeli — LiDAR", serviceSlug: "hava-lidar", year: 2023, area: "860 ha" },
    ],
  },
  {
    id: "istanbul", slug: "istanbul", name: "İstanbul", lat: 41.0082, lon: 28.9784,
    projects: [
      { id: "ist-1", title: "Kentsel dönüşüm alanı 3B modelleme", serviceSlug: "dijital-ikiz-3b-bim", year: 2024, area: "310 ha" },
      { id: "ist-2", title: "Şantiye ilerleme takibi — 14 dönem", serviceSlug: "drone-ile-haritalama", year: 2025, area: "48 ha" },
    ],
  },
  {
    id: "ankara", slug: "ankara", name: "Ankara", lat: 39.9334, lon: 32.8597,
    projects: [
      { id: "ank-1", title: "Halihazır harita üretimi", serviceSlug: "halihazir-harita-uretimi", year: 2024, area: "2.100 ha" },
    ],
  },
  {
    id: "izmir", slug: "izmir", name: "İzmir", lat: 38.4237, lon: 27.1428,
    projects: [
      { id: "izm-1", title: "Havza eğim ve akış analizi", serviceSlug: "cografi-analizler", year: 2025, area: "5.400 ha" },
    ],
  },
  {
    id: "bursa", slug: "bursa", name: "Bursa", lat: 40.1826, lon: 29.0665,
    projects: [
      { id: "brs-1", title: "Organize sanayi bölgesi CBS veri üretimi", serviceSlug: "cografi-bilgi-sistemleri", year: 2023, area: "780 ha" },
    ],
  },
  {
    id: "antalya", slug: "antalya", name: "Antalya", lat: 36.8969, lon: 30.7133,
    projects: [
      { id: "ant-1", title: "Kıyı bandı batimetrik ölçüm", serviceSlug: "batimetrik-haritalama", year: 2024, area: "1.950 ha" },
    ],
  },
  {
    id: "konya", slug: "konya", name: "Konya", lat: 37.8746, lon: 32.4932,
    projects: [
      { id: "kny-1", title: "Sulama havzası uygunluk analizi", serviceSlug: "cografi-analizler", year: 2025, area: "12.300 ha" },
    ],
  },
  {
    id: "zonguldak", slug: "zonguldak", name: "Zonguldak", lat: 41.4564, lon: 31.7987,
    projects: [
      { id: "zng-1", title: "Açık ocak şev ve basamak taraması", serviceSlug: "yersel-lazer-tarama", year: 2025, area: "420 ha" },
    ],
  },
  {
    id: "sirnak", slug: "sirnak", name: "Şırnak", lat: 37.5164, lon: 42.4611,
    projects: [
      { id: "srn-1", title: "Maden sahası stok takibi", serviceSlug: "cografi-analizler", year: 2024, area: "260 ha" },
    ],
  },
  {
    id: "trabzon", slug: "trabzon", name: "Trabzon", lat: 41.0027, lon: 39.7168,
    projects: [
      { id: "trb-1", title: "Heyelan riskli yamaç arazi modeli", serviceSlug: "hava-lidar", year: 2023, area: "540 ha" },
    ],
  },
  {
    id: "erzurum", slug: "erzurum", name: "Erzurum", lat: 39.9, lon: 41.27,
    projects: [
      { id: "erz-1", title: "İletim hattı koridor taraması", serviceSlug: "hava-lidar", year: 2024, area: "72 km hat" },
    ],
  },
  {
    id: "gaziantep", slug: "gaziantep", name: "Gaziantep", lat: 37.0662, lon: 37.3833,
    projects: [
      { id: "gzt-1", title: "Afet sonrası hasar tespit uçuşu", serviceSlug: "fotogrametrik-haritalama", year: 2023, area: "1.680 ha" },
    ],
  },
  {
    id: "mugla", slug: "mugla", name: "Muğla", lat: 37.2153, lon: 28.3636,
    projects: [
      { id: "mgl-1", title: "Orman yangını sonrası değişim analizi", serviceSlug: "cografi-analizler", year: 2024, area: "3.100 ha" },
    ],
  },
  {
    id: "samsun", slug: "samsun", name: "Samsun", lat: 41.2867, lon: 36.33,
    projects: [
      { id: "sms-1", title: "Delta ovası halihazır harita", serviceSlug: "halihazir-harita-uretimi", year: 2025, area: "2.740 ha" },
    ],
  },
];

export const cities: City[] = rawCities.map((city) => ({
  ...city,
  projects: city.projects.map((project) => ({
    ...project,
    slug: slugify(`${city.name}-${project.title}`),
    summary: "",
    description: "",
  })),
}));

export const getCity = (id: string) => cities.find((c) => c.id === id || c.slug === id);

export const totalProjects = cities.reduce((n, c) => n + c.projects.length, 0);

/** Harita sahnelerinin cerceve merkezleri. */
export const FOCUS = {
  turkey: { lat: 39.0, lon: 35.2 },
  canakkale: { lat: 40.1553, lon: 26.4142 },
} as const;
