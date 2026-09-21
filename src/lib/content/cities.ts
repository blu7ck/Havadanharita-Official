import { unstable_cache } from "next/cache";
import type { City, Project, ProjectMedia } from "@/data/city-types";
import { cities as seedCities } from "@/data/cities";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import { parseCartaXShareId } from "@/components/cartax/CartaXEmbed";

/**
 * Saha ve proje okuma katmani.
 *
 * `services` ile ayni desen (bkz. content/services.ts): sorgu etiketli
 * onbellekte, sayfalar statik kaliyor, panelden kaydedilince etiket
 * tazeleniyor.
 *
 * Yedek (src/data/cities.ts) yalnizca Supabase HIC TANIMLI DEGILSE
 * kullaniliyor - yani ortam degiskeni olmayan bir gelistirme kurulumunda.
 * Bos tablo da sorgu hatasi da yedege dusurmuyor: birincisi "saha yok"
 * demek, ikincisinde uydurma referans yayinlamaktansa bos kalmak dogru.
 */

export const CITIES_TAG = "cities";

type ProjectRow = {
  id: string;
  slug: string | null;
  title: string | null;
  summary: string | null;
  description: string | null;
  client: string | null;
  year: number | null;
  area: string | null;
  media: unknown;
  cartax_share: string | null;
  sort_order: number | null;
  service: { slug: string } | { slug: string }[] | null;
};

type CityRow = {
  id: string;
  slug: string;
  name: string;
  lat: number;
  lon: number;
  projects: ProjectRow[] | null;
};

const SELECT =
  "id, slug, name, lat, lon, projects(id, slug, title, summary, description, client, year, area, media, cartax_share, sort_order, service:services(slug))";

/* Medya opsiyonel: src bos ise alan hic olusturulmuyor. Kartlar
   `media` var mi diye bakiyor, bos bir nesne "var" sayilirdi. */
function asMedia(v: unknown): ProjectMedia | undefined {
  if (typeof v !== "object" || v === null) return undefined;
  const o = v as Record<string, unknown>;
  const src = typeof o.src === "string" ? o.src.trim() : "";
  if (!src) return undefined;

  const poster = typeof o.poster === "string" && o.poster.trim() ? o.poster : undefined;
  return {
    kind: o.kind === "video" ? "video" : "image",
    src,
    poster,
    alt: typeof o.alt === "string" ? o.alt : "",
  };
}

/* Supabase ic ice iliskiyi surumune gore tekil nesne ya da dizi olarak
   dondurebiliyor; ikisini de karsiliyoruz. */
function serviceSlug(v: ProjectRow["service"]): string {
  if (!v) return "";
  const first = Array.isArray(v) ? v[0] : v;
  return first?.slug ?? "";
}

function rowToCity(row: CityRow): City {
  const projects: Project[] = (row.projects ?? [])
    .slice()
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((p) => ({
      id: p.id,
      slug: p.slug ?? "",
      title: p.title ?? "",
      summary: p.summary ?? "",
      description: p.description ?? "",
      serviceSlug: serviceSlug(p.service),
      client: p.client?.trim() || undefined,
      year: p.year ?? null,
      area: p.area ?? "",
      media: asMedia(p.media),
      /* Yeni kayitlar zaten yalnizca kimlik tutuyor (bkz. sahalar/actions.ts);
         eski kayitlarda ham gomme kodu olabilir. Burada da kimlige
         indirgeniyor ki o metin sayfa verisine ve HTML kaynagina hic
         girmesin. */
      cartaxShare: parseCartaXShareId(p.cartax_share) ?? undefined,
    }));

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    lat: row.lat,
    lon: row.lon,
    projects,
  };
}

async function fetchCities(): Promise<City[]> {
  if (!isSupabaseConfigured) return seedCities;

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("cities")
    .select(SELECT)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  /* BOS SONUC ariza degil, gecerli bir cevaptir - "kayitli saha yok" -
     ve oldugu gibi donuyor.

     Onceki hali bos tabloyu yedege dusuruyordu ve sonucu suydu: panelden
     butun sahalar silindiginde site src/data/cities.ts icindeki YER
     TUTUCU kayitlari gostermeye devam ediyordu. Yonetici siliyor, sitede
     hicbir sey degismiyordu. Daha kotu bir hali de var: anon okuma
     yalnizca yayindakileri gordugu icin "hepsini yayindan kaldir" da
     sifir satir demek - o durumda site uydurma proje kayitlarini yayina
     almis olurdu.

     HATA durumunda da yedege DUSULMUYOR, bos liste doniyor. Sebep ayni:
     bu dosyadaki kayitlar gercek is gecmisi degil. Supabase'in gecici
     bir kesintisinde ziyaretciye uydurma referans gostermektense proje
     bolumunun bos kalmasi dogru olan. (Hizmetlerde durum farkli, orada
     yedek gercek katalog - bkz. content/services.ts.) */
  if (error) {
    console.error("[icerik] sahalar okunamadi, bos liste donuluyor:", error.message);
    return [];
  }

  return ((data ?? []) as unknown as CityRow[]).map(rowToCity);
}

/*
 * Anahtardaki surum numarasi: donen nesnenin SEKLI degistiginde artiriliyor
 * (slug/summary/description eklendiginde v2 oldu). Onbellekteki eski girisler
 * eski sekilde duruyor; anahtar degismezse sayfalar olmayan alanlari okumaya
 * calisip cokuyor. Uretimde build kimligi bunu zaten sifirliyor ama
 * gelistirmede onbellek diskte kaliyor.
 */
export const getCities = unstable_cache(fetchCities, ["cities:list:v2"], {
  tags: [CITIES_TAG],
});

/** Kartlarda ve baslıklarda kullanilan toplam is sayisi. */
export function countProjects(cities: City[]): number {
  return cities.reduce((n, c) => n + c.projects.length, 0);
}
