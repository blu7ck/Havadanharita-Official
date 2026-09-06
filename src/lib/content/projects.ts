import type { City, Project } from "@/data/city-types";
import { getCities } from "./cities";

/**
 * Projelerin duz listesi.
 *
 * Sahalardan TURETILIYOR, ayri bir sorgu atmiyor: `getCities()` zaten
 * projeleri ic ice getiriyor ve `cities` etiketiyle onbellekte. Ikinci bir
 * sorgu hem gereksiz hem de iki ayri onbellek girisi demek olurdu -
 * panelden kaydedildiginde biri tazelenip oteki bayat kalabilirdi.
 *
 * Sehir sehir gruplama bilincli olarak burada bitiyor: /projeler artik
 * duz bir liste ve filtreleme yontem/sehir/yil eksenlerinde yapiliyor.
 */

export type ProjectWithCity = Project & {
  city: Pick<City, "id" | "slug" | "name" | "lat" | "lon">;
};

export async function getProjects(): Promise<ProjectWithCity[]> {
  const cities = await getCities();

  return cities.flatMap((city) =>
    city.projects.map((project) => ({
      ...project,
      city: { id: city.id, slug: city.slug, name: city.name, lat: city.lat, lon: city.lon },
    }))
  );
}

/** Detay sayfasi olan projeler - adresi olmayan kayit sayfa almaz. */
export async function getRoutableProjects(): Promise<ProjectWithCity[]> {
  const all = await getProjects();
  return all.filter((p) => Boolean(p.slug));
}

export async function getProjectBySlug(slug: string): Promise<ProjectWithCity | undefined> {
  const all = await getProjects();
  return all.find((p) => p.slug === slug);
}

/** Filtre kutularini besleyen secenekler.
    Yil bilincli olarak yok: kartta bilgi olarak duruyor ama filtre
    olarak ziyaretcinin sordugu soruya karsilik gelmiyordu. */
export function projectFilters(projects: ProjectWithCity[]) {
  const cities = new Map<string, string>();
  for (const p of projects) cities.set(p.city.slug, p.city.name);

  return {
    cities: [...cities]
      .map(([slug, name]) => ({ slug, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "tr")),
  };
}
