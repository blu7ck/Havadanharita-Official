import "server-only";
import { createSessionClient } from "@/lib/supabase/server";
import { LANDING_DEFAULTS, type LandingContent } from "@/data/landing";

/**
 * Panelin acilis metinleri okumasi.
 *
 * Satir henuz yoksa VARSAYILANLAR doniyor - yonetici bos bir formla
 * karsilasmasin, mevcut metinleri gorup uzerinde duzenlesin. Ilk
 * "Kaydet" satiri olusturuyor.
 *
 * Satir VARSA icerigi oldugu gibi geliyor; bos alan bos gorunuyor. Site
 * tarafi da (content/landing.ts) ayni sekilde okuyor - formda ne
 * gorunuyorsa sayfada o var. Bos alani varsayilanla doldurmak, panelin
 * sitede olmayan bir metni gosteriyor olmasi demekti.
 */

export const MISSING_LANDING_TABLE = "ACILIS_TABLOSU_YOK";

function isMissingTable(message: string) {
  return (
    message.includes("does not exist") ||
    message.includes("Could not find the table") ||
    message.includes("schema cache")
  );
}

export type LegendService = {
  id: string;
  code: string;
  title: string;
  icon: string;
  published: boolean;
  showInLegend: boolean;
  sortOrder: number;
};

export async function getLandingDraft(): Promise<LandingContent> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("landing_content")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    if (isMissingTable(error.message)) throw new Error(MISSING_LANDING_TABLE);
    throw new Error(`Açılış metinleri okunamadı: ${error.message}`);
  }
  if (!data) return LANDING_DEFAULTS;

  const str = (v: unknown) => (typeof v === "string" ? v : "");

  return {
    heroEyebrow: str(data.hero_eyebrow),
    heroSteps: Array.isArray(data.hero_steps)
      ? (data.hero_steps as LandingContent["heroSteps"])
      : LANDING_DEFAULTS.heroSteps,
    partnerNote: str(data.partner_note),
    partnerLinkLabel: str(data.partner_link_label),
    mapEyebrow: str(data.map_eyebrow),
    mapHeading: str(data.map_heading),
    mapHint: str(data.map_hint),
    legendTitle: str(data.legend_title),
    legendNote: str(data.legend_note),
    legendLinkLabel: str(data.legend_link_label),
    aboutEyebrow: str(data.about_eyebrow),
    aboutHeading: str(data.about_heading),
    aboutHeadingAccent: str(data.about_heading_accent),
    aboutBody: str(data.about_body),
  };
}

/** Lejantta gorunurluk ve siralama icin hizmet listesi. */
export async function listLegendServices(): Promise<LegendService[]> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("services")
    .select("id, code, title, icon, published, show_in_legend, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    if (isMissingTable(error.message)) throw new Error(MISSING_LANDING_TABLE);
    throw new Error(`Yöntem listesi okunamadı: ${error.message}`);
  }

  return (data ?? []).map((r) => ({
    id: r.id as string,
    code: r.code as string,
    title: r.title as string,
    icon: (r.icon as string) ?? "",
    published: Boolean(r.published),
    showInLegend: r.show_in_legend !== false,
    sortOrder: Number(r.sort_order ?? 0),
  }));
}
