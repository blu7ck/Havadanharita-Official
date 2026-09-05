/**
 * Harita sahnesindeki tiklanabilir sehir noktalari.
 *
 * DIKKAT: Buradaki proje kayitlari YER TUTUCUDUR - gercek is gecmisi degil.
 * Tasarimin dolu halini gorebilmek ve admin panelin besleyecegi semayi
 * sabitlemek icin duruyorlar. Yayina cikmadan once musteriden gelen
 * gercek verilerle degistirilmeli.
 */
export type Project = {
  id: string;
  title: string;
  serviceSlug: string;
  year: number;
  /** Isin olcegi - kartta one cikan sayi */
  area: string;
  client?: string;
};

export type City = {
  id: string;
  name: string;
  lat: number;
  lon: number;
  /** Haritada oncelik: 1 buyuk pin, 2 orta, 3 kucuk */
  rank: 1 | 2 | 3;
  projects: Project[];
};

export const cities: City[] = [
  {
    id: "canakkale", name: "Çanakkale", lat: 40.1553, lon: 26.4142, rank: 1,
    projects: [
      { id: "cnk-1", title: "Boğaz kıyı şeridi ortofoto çalışması", serviceSlug: "fotogrametrik-haritalama", year: 2024, area: "1.240 ha" },
      { id: "cnk-2", title: "Orman içi zemin modeli — LiDAR", serviceSlug: "hava-lidar", year: 2023, area: "860 ha" },
    ],
  },
  {
    id: "istanbul", name: "İstanbul", lat: 41.0082, lon: 28.9784, rank: 1,
    projects: [
      { id: "ist-1", title: "Kentsel dönüşüm alanı 3B modelleme", serviceSlug: "dijital-ikiz-3b-bim", year: 2024, area: "310 ha" },
      { id: "ist-2", title: "Şantiye ilerleme takibi — 14 dönem", serviceSlug: "drone-ile-haritalama", year: 2025, area: "48 ha" },
    ],
  },
  {
    id: "ankara", name: "Ankara", lat: 39.9334, lon: 32.8597, rank: 1,
    projects: [
      { id: "ank-1", title: "Halihazır harita üretimi", serviceSlug: "halihazir-harita-uretimi", year: 2024, area: "2.100 ha" },
    ],
  },
  {
    id: "izmir", name: "İzmir", lat: 38.4237, lon: 27.1428, rank: 1,
    projects: [
      { id: "izm-1", title: "Havza eğim ve akış analizi", serviceSlug: "cografi-analizler", year: 2025, area: "5.400 ha" },
    ],
  },
  {
    id: "bursa", name: "Bursa", lat: 40.1826, lon: 29.0665, rank: 2,
    projects: [
      { id: "brs-1", title: "Organize sanayi bölgesi CBS veri üretimi", serviceSlug: "cografi-bilgi-sistemleri", year: 2023, area: "780 ha" },
    ],
  },
  {
    id: "antalya", name: "Antalya", lat: 36.8969, lon: 30.7133, rank: 2,
    projects: [
      { id: "ant-1", title: "Kıyı bandı batimetrik ölçüm", serviceSlug: "batimetrik-haritalama", year: 2024, area: "1.950 ha" },
    ],
  },
  {
    id: "konya", name: "Konya", lat: 37.8746, lon: 32.4932, rank: 2,
    projects: [
      { id: "kny-1", title: "Sulama havzası uygunluk analizi", serviceSlug: "cografi-analizler", year: 2025, area: "12.300 ha" },
    ],
  },
  {
    id: "zonguldak", name: "Zonguldak", lat: 41.4564, lon: 31.7987, rank: 2,
    projects: [
      { id: "zng-1", title: "Açık ocak şev ve basamak taraması", serviceSlug: "yersel-lazer-tarama", year: 2025, area: "420 ha" },
    ],
  },
  {
    id: "sirnak", name: "Şırnak", lat: 37.5164, lon: 42.4611, rank: 3,
    projects: [
      { id: "srn-1", title: "Maden sahası stok takibi", serviceSlug: "cografi-analizler", year: 2024, area: "260 ha" },
    ],
  },
  {
    id: "trabzon", name: "Trabzon", lat: 41.0027, lon: 39.7168, rank: 3,
    projects: [
      { id: "trb-1", title: "Heyelan riskli yamaç arazi modeli", serviceSlug: "hava-lidar", year: 2023, area: "540 ha" },
    ],
  },
  {
    id: "erzurum", name: "Erzurum", lat: 39.9, lon: 41.27, rank: 3,
    projects: [
      { id: "erz-1", title: "İletim hattı koridor taraması", serviceSlug: "hava-lidar", year: 2024, area: "72 km hat" },
    ],
  },
  {
    id: "gaziantep", name: "Gaziantep", lat: 37.0662, lon: 37.3833, rank: 3,
    projects: [
      { id: "gzt-1", title: "Afet sonrası hasar tespit uçuşu", serviceSlug: "fotogrametrik-haritalama", year: 2023, area: "1.680 ha" },
    ],
  },
  {
    id: "mugla", name: "Muğla", lat: 37.2153, lon: 28.3636, rank: 3,
    projects: [
      { id: "mgl-1", title: "Orman yangını sonrası değişim analizi", serviceSlug: "cografi-analizler", year: 2024, area: "3.100 ha" },
    ],
  },
  {
    id: "samsun", name: "Samsun", lat: 41.2867, lon: 36.33, rank: 3,
    projects: [
      { id: "sms-1", title: "Delta ovası halihazır harita", serviceSlug: "halihazir-harita-uretimi", year: 2025, area: "2.740 ha" },
    ],
  },
];

export const getCity = (id: string) => cities.find((c) => c.id === id);

export const totalProjects = cities.reduce((n, c) => n + c.projects.length, 0);

/** Harita sahnelerinin cerceve merkezleri. */
export const FOCUS = {
  turkey: { lat: 39.0, lon: 35.2 },
  canakkale: { lat: 40.1553, lon: 26.4142 },
} as const;
