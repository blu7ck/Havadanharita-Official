import "server-only";
import { createSessionClient } from "@/lib/supabase/server";
import type { CityDraft, CitySummary, ServiceOption } from "./city-draft";

/**
 * Panelin saha okumasi.
 *
 * Site tarafi (content/cities.ts) yalnizca yayindakileri gorur; panel
 * taslaklari da gormek zorunda oldugu icin oturumlu istemciyle ayri
 * okuyor.
 */

export type {
  ProjectDraft,
  CityDraft,
  CitySummary,
  ServiceOption,
} from "./city-draft";
export { emptyProject, emptyCity } from "./city-draft";

export async function listServiceOptions(): Promise<ServiceOption[]> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("services")
    .select("id, code, title")
    .order("sort_order", { ascending: true });

  if (error) throw new Error(`Hizmet listesi okunamadı: ${error.message}`);
  return (data ?? []) as ServiceOption[];
}

/** Migration henuz calistirilmamis mi? Panel bunu cokme yerine
    yonlendirici bir mesajla karsilamali. */
export const MISSING_TABLE = "SAHA_TABLOSU_YOK";

function isMissingTable(message: string): boolean {
  return (
    message.includes("does not exist") ||
    message.includes("Could not find the table") ||
    message.includes("schema cache")
  );
}

export async function listCitiesForAdmin(): Promise<CitySummary[]> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("cities")
    .select("id, slug, name, published, projects(id, media)")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    if (isMissingTable(error.message)) throw new Error(MISSING_TABLE);
    throw new Error(`Sahalar okunamadı: ${error.message}`);
  }

  return (data ?? []).map((row) => {
    const projects = (row.projects ?? []) as { media: unknown }[];
    return {
      id: row.id as string,
      slug: row.slug as string,
      name: row.name as string,
      published: Boolean(row.published),
      projectCount: projects.length,
      mediaCount: projects.filter((p) => {
        const m = (typeof p.media === "object" && p.media !== null ? p.media : {}) as Record<
          string,
          unknown
        >;
        return typeof m.src === "string" && m.src.trim().length > 0;
      }).length,
    };
  });
}

export async function getCityDraft(id: string): Promise<CityDraft | null> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("cities")
    .select(
      "id, slug, name, lat, lon, published, projects(id, slug, title, summary, description, service_id, client, year, area, media, cartax_share, published, sort_order)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`Saha okunamadı: ${error.message}`);
  if (!data) return null;

  type Row = {
    id: string;
    slug: string | null;
    title: string | null;
    summary: string | null;
    description: string | null;
    service_id: string | null;
    client: string | null;
    year: number | null;
    area: string | null;
    media: unknown;
    cartax_share: string | null;
    published: boolean;
    sort_order: number | null;
  };

  const projects = ((data.projects ?? []) as Row[])
    .slice()
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((p) => {
      const m = (typeof p.media === "object" && p.media !== null ? p.media : {}) as Record<
        string,
        unknown
      >;
      return {
        id: p.id,
        slug: p.slug ?? "",
        title: p.title ?? "",
        summary: p.summary ?? "",
        description: p.description ?? "",
        serviceId: p.service_id,
        client: p.client ?? "",
        year: p.year === null ? "" : String(p.year),
        area: p.area ?? "",
        media: {
          kind: m.kind === "video" ? ("video" as const) : ("image" as const),
          src: typeof m.src === "string" ? m.src : "",
          poster: typeof m.poster === "string" ? m.poster : "",
          alt: typeof m.alt === "string" ? m.alt : "",
        },
        cartaxShare: p.cartax_share ?? "",
        published: Boolean(p.published),
      };
    });

  return {
    id: data.id,
    slug: data.slug ?? "",
    name: data.name ?? "",
    lat: data.lat === null ? "" : String(data.lat),
    lon: data.lon === null ? "" : String(data.lon),
    published: Boolean(data.published),
    projects,
  };
}
