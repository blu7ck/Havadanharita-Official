import "server-only";
import { createSessionClient } from "@/lib/supabase/server";

/**
 * Panelin hizmet okumasi.
 *
 * Site tarafindaki `lib/content/services.ts` yalnizca YAYINDAKI kayitlari
 * gorur (RLS kurali). Panel taslaklari da gormek zorunda oldugu icin
 * oturumlu istemci uzerinden ayri okuyor. Bu ayrim bilincli: yayin
 * filtresi uygulama kodunda degil veritabaninda duruyor, dolayisiyla
 * yanlislikla taslak bir hizmetin siteye dusmesi mumkun degil.
 */

export type ServiceDraft = {
  id: string | null;
  slug: string;
  code: string;
  title: string;
  summary: string;
  lead: string;
  intro: string[];
  steps: { title: string; body: string }[];
  useCases: string[];
  outputs: string[];
  spec: { label: string; value: string };
  details: { label: string; value: string }[];
  faq: { q: string; a: string }[];
  icon: string;
  media: { kind: "image" | "video"; src: string; poster: string; alt: string };
  published: boolean;
};

export type ServiceSummary = {
  id: string;
  slug: string;
  code: string;
  title: string;
  icon: string;
  published: boolean;
  sortOrder: number;
  hasMedia: boolean;
  updatedAt: string;
};

const asStringList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

function asPairList(v: unknown, a: string, b: string) {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null)
    .map((x) => ({ [a]: String(x[a] ?? ""), [b]: String(x[b] ?? "") }));
}

export function emptyDraft(): ServiceDraft {
  return {
    id: null,
    slug: "",
    code: "",
    title: "",
    summary: "",
    lead: "",
    intro: [""],
    steps: [],
    useCases: [],
    outputs: [],
    spec: { label: "", value: "" },
    details: [],
    faq: [],
    icon: "",
    media: { kind: "image", src: "", poster: "", alt: "" },
    published: false,
  };
}

export async function listServicesForAdmin(): Promise<ServiceSummary[]> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("services")
    .select("id, slug, code, title, icon, published, sort_order, media, updated_at")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw new Error(`Hizmetler okunamadı: ${error.message}`);

  return (data ?? []).map((r) => {
    const media = (typeof r.media === "object" && r.media !== null ? r.media : {}) as Record<
      string,
      unknown
    >;
    return {
      id: r.id as string,
      slug: r.slug as string,
      code: r.code as string,
      title: r.title as string,
      icon: (r.icon as string) ?? "",
      published: Boolean(r.published),
      sortOrder: Number(r.sort_order ?? 0),
      hasMedia: typeof media.src === "string" && media.src.trim().length > 0,
      updatedAt: String(r.updated_at ?? ""),
    };
  });
}

export async function getServiceDraft(id: string): Promise<ServiceDraft | null> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.from("services").select("*").eq("id", id).maybeSingle();

  if (error) throw new Error(`Hizmet okunamadı: ${error.message}`);
  if (!data) return null;

  const spec = (typeof data.spec === "object" && data.spec !== null ? data.spec : {}) as Record<
    string,
    unknown
  >;
  const media = (typeof data.media === "object" && data.media !== null ? data.media : {}) as Record<
    string,
    unknown
  >;

  return {
    id: data.id,
    slug: data.slug ?? "",
    code: data.code ?? "",
    title: data.title ?? "",
    summary: data.summary ?? "",
    lead: data.lead ?? "",
    intro: asStringList(data.intro),
    steps: asPairList(data.steps, "title", "body") as ServiceDraft["steps"],
    useCases: asStringList(data.use_cases),
    outputs: asStringList(data.outputs),
    spec: { label: String(spec.label ?? ""), value: String(spec.value ?? "") },
    details: asPairList(data.details, "label", "value") as ServiceDraft["details"],
    faq: asPairList(data.faq, "q", "a") as ServiceDraft["faq"],
    icon: data.icon ?? "",
    media: {
      kind: media.kind === "video" ? "video" : "image",
      src: typeof media.src === "string" ? media.src : "",
      poster: typeof media.poster === "string" ? media.poster : "",
      alt: typeof media.alt === "string" ? media.alt : "",
    },
    published: Boolean(data.published),
  };
}
