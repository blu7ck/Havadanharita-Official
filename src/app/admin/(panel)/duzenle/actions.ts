"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { createSessionClient } from "@/lib/supabase/server";
import { LANDING_TAG } from "@/lib/content/landing";
import { SERVICES_TAG } from "@/lib/content/services";
import type { LandingContent } from "@/data/landing";

/**
 * Acilis sayfasi metinlerinin yazma islemleri.
 *
 * Diger panel eylemleriyle ayni desen: `requireAdmin()` ile basliyor,
 * ikinci savunma hatti veritabanindaki RLS kurallari.
 */

export type ActionResult = { ok: true } | { ok: false; error: string };

function revalidateLanding() {
  revalidateTag(LANDING_TAG, { expire: 0 });
  revalidatePath("/");
}

export async function saveLandingContent(content: LandingContent): Promise<ActionResult> {
  await requireAdmin();

  if (!content.heroSteps.some((s) => s.title.trim()))
    return { ok: false, error: "En az bir adımın başlığı dolu olmalı." };

  const supabase = await createSessionClient();

  const row = {
    id: 1,
    hero_eyebrow: content.heroEyebrow.trim(),
    hero_steps: content.heroSteps
      .filter((s) => s.title.trim() || s.body.trim())
      .map((s) => ({ icon: s.icon.trim(), title: s.title.trim(), body: s.body.trim() })),
    partner_note: content.partnerNote.trim(),
    partner_link_label: content.partnerLinkLabel.trim(),
    map_eyebrow: content.mapEyebrow.trim(),
    map_heading: content.mapHeading.trim(),
    map_hint: content.mapHint.trim(),
    legend_title: content.legendTitle.trim(),
    legend_note: content.legendNote.trim(),
    legend_link_label: content.legendLinkLabel.trim(),
    about_eyebrow: content.aboutEyebrow.trim(),
    about_heading: content.aboutHeading.trim(),
    about_heading_accent: content.aboutHeadingAccent.trim(),
    about_body: content.aboutBody.trim(),
  };

  /* Tek satirlik tablo: upsert hem ilk kayitta olusturuyor hem
     sonrasinda guncelliyor. */
  const { error } = await supabase.from("landing_content").upsert(row, { onConflict: "id" });
  if (error) return { ok: false, error: friendly(error.message) };

  revalidateLanding();
  return { ok: true };
}

/** Haritadaki lejantta bir yontemin gorunurlugu. */
export async function setLegendVisibility(id: string, visible: boolean): Promise<void> {
  await requireAdmin();

  const supabase = await createSessionClient();
  const { error } = await supabase.from("services").update({ show_in_legend: visible }).eq("id", id);
  if (error) throw new Error(friendly(error.message));

  revalidateTag(SERVICES_TAG, { expire: 0 });
  revalidatePath("/");
  revalidatePath("/admin/duzenle");
}

/** Lejant ve hizmetler sayfasindaki ortak siralama. */
export async function reorderLegend(ids: string[]): Promise<void> {
  await requireAdmin();

  const supabase = await createSessionClient();
  for (const [index, id] of ids.entries()) {
    const { error } = await supabase
      .from("services")
      .update({ sort_order: (index + 1) * 10 })
      .eq("id", id);
    if (error) throw new Error(friendly(error.message));
  }

  revalidateTag(SERVICES_TAG, { expire: 0 });
  revalidatePath("/");
  revalidatePath("/hizmetler");
  revalidatePath("/admin/duzenle");
  revalidatePath("/admin/hizmetler");
}

function friendly(message: string): string {
  if (message.includes("row-level security"))
    return "Bu işlem için yetkiniz yok. Oturumunuz düşmüş olabilir, çıkış yapıp tekrar girin.";
  if (message.includes("does not exist") || message.includes("schema cache"))
    return "Veritabanı tablosu bulunamadı. supabase/migrations/20260906_acilis_icerigi.sql çalıştırılmalı.";
  return message;
}
