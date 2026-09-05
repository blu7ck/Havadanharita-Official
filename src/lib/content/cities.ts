import { unstable_cache } from "next/cache";
import type { City, Project, ProjectMedia } from "@/data/city-types";
import { cities as seedCities } from "@/data/cities";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";

/**
 * Saha ve proje okuma katmani.
 *
 * `services` ile ayni desen (bkz. content/services.ts): sorgu etiketli
 * onbellekte, sayfalar statik kaliyor, panelden kaydedilince etiket
 * tazeleniyor. Supabase yoksa veya sorgu duserse src/data/cities.ts
 * yedegine iniyor.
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
      cartaxShare: p.cartax_share?.trim() || undefined,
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

  if (error) {
    console.error("[icerik] sahalar okunamadi, yerel veriye dusuldu:", error.message);
    return seedCities;
  }
  if (!data || data.length === 0) {
    console.warn(
      "[icerik] cities tablosu bos, yerel veriye dusuldu. " +
        "Panelde Sahalar > Mevcut icerigi aktar calistirilmali."
    );
    return seedCities;
  }

  return (data as unknown as CityRow[]).map(rowToCity);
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
