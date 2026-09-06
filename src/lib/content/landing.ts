import { unstable_cache } from "next/cache";
import { LANDING_DEFAULTS, type LandingContent, type LandingStep } from "@/data/landing";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";

/**
 * Acilis sayfasi metinlerinin okuma katmani.
 *
 * `services` ve `cities` ile ayni desen: etiketli onbellek, panelden
 * kaydedilince tazeleniyor.
 *
 * Varsayilanlara (src/data/landing.ts) SATIR YOKSA dusuluyor: Supabase
 * tanimsiz, sorgu hatali ya da panelden hic kaydedilmemis. Satir varsa
 * icerigi OLDUGU GIBI kullaniliyor - bos birakilan alan bos kaliyor.
 *
 * Bir ara alan bazinda yedek vardi (bos alan -> varsayilan metin).
 * Kulaga koruyucu geliyor ama panelde bir metni silmeyi imkansiz
 * kiliyordu: siliyorsun, kaydediyorsun, eski metin geri geliyor. Kural
 * su: panelde ne yaziyorsa sitede o var.
 */

export const LANDING_TAG = "landing";

const SELECT =
  "hero_eyebrow, hero_steps, partner_note, partner_link_label, " +
  "map_eyebrow, map_heading, map_hint, legend_title, legend_note, legend_link_label, " +
  "about_eyebrow, about_heading, about_heading_accent, about_body";

type Row = Record<string, unknown>;

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/* Dizi degilse (elle bozulmus kayit) varsayilana donuluyor; BOS dizi
   yoneticinin secimi sayiliyor ve hic adim gosterilmiyor. */
function steps(v: unknown): LandingStep[] {
  if (!Array.isArray(v)) return LANDING_DEFAULTS.heroSteps;
  return v
    .filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null)
    .map((x) => ({
      icon: String(x.icon ?? ""),
      title: String(x.title ?? ""),
      body: String(x.body ?? ""),
    }))
    .filter((s) => s.title.trim());
}

function rowToContent(row: Row): LandingContent {
  return {
    heroEyebrow: text(row.hero_eyebrow),
    heroSteps: steps(row.hero_steps),
    partnerNote: text(row.partner_note),
    partnerLinkLabel: text(row.partner_link_label),
    mapEyebrow: text(row.map_eyebrow),
    mapHeading: text(row.map_heading),
    mapHint: text(row.map_hint),
    legendTitle: text(row.legend_title),
    legendNote: text(row.legend_note),
    legendLinkLabel: text(row.legend_link_label),
    aboutEyebrow: text(row.about_eyebrow),
    aboutHeading: text(row.about_heading),
    aboutHeadingAccent: text(row.about_heading_accent),
    aboutBody: text(row.about_body),
  };
}

async function fetchLanding(): Promise<LandingContent> {
  if (!isSupabaseConfigured) return LANDING_DEFAULTS;

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("landing_content")
    .select(SELECT)
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    console.error("[icerik] acilis metinleri okunamadi, varsayilana dusuldu:", error.message);
    return LANDING_DEFAULTS;
  }
  if (!data) return LANDING_DEFAULTS;

  return rowToContent(data as unknown as Row);
}

export const getLandingContent = unstable_cache(fetchLanding, ["landing:content"], {
  tags: [LANDING_TAG],
});
