"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { createSessionClient } from "@/lib/supabase/server";
import { SERVICES_TAG } from "@/lib/content/services";
import type { ServiceDraft } from "@/lib/content/admin-services";
import { services as seedServices } from "@/data/services";

/**
 * Hizmet yazma islemleri.
 *
 * Her eylem `requireAdmin()` ile basliyor. Bu bir formalite degil: sunucu
 * eylemleri disaridan dogrudan cagrilabilen HTTP uc noktalaridir, arayuzde
 * dugmeyi gizlemek yetki kontrolu yerine gecmez. Ikinci savunma hatti
 * veritabaninda: RLS kurallari yonetici olmayan bir oturumun yazmasini
 * zaten reddediyor.
 */

export type ActionResult = { ok: true; id: string } | { ok: false; error: string };

/* -------------------------------------------------------------------------
   Onbellek tazeleme
   Panelden kaydedilen icerik siteye ancak burasi calisinca yansiyor.
   `revalidateTag` veri onbellegini, `revalidatePath` o veriyi kullanan
   sayfalari dusuruyor; ikisi birlikte gerekiyor.
   `{ expire: 0 }`: bayat icerik servis edilmesin, bir sonraki istek taze
   veriyi beklesin - yonetici kaydettigi seyi hemen gormeli.
   ------------------------------------------------------------------------- */
function revalidateServiceContent() {
  revalidateTag(SERVICES_TAG, { expire: 0 });
  revalidatePath("/hizmetler");
  revalidatePath("/hizmetler/[slug]", "page");
  revalidatePath("/projeler");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function validate(draft: ServiceDraft): string | null {
  if (!draft.title.trim()) return "Başlık boş olamaz.";
  if (!draft.slug.trim()) return "URL adresi (slug) boş olamaz.";
  if (!SLUG_PATTERN.test(draft.slug))
    return "URL adresi yalnızca küçük harf, rakam ve tire içerebilir (örnek: hava-lidar).";
  if (!draft.code.trim()) return "Kod boş olamaz.";
  if (draft.code.trim().length > 6) return "Kod en fazla 6 karakter olmalı.";
  if (draft.published && !draft.summary.trim())
    return "Yayına almadan önce özet yazılmalı — kartlarda ve arama sonuçlarında bu görünüyor.";
  if (draft.published && !draft.media.alt.trim())
    return "Yayına almadan önce görsel açıklaması yazılmalı; erişilebilirlik ve görsel araması için gerekli.";
  return null;
}

/** Taslagi veritabani satirina cevirir. Bos dizi elemanlari temizleniyor -
    formda birakılan bos satirlar siteye bosluk olarak dusmesin. */
function toRow(draft: ServiceDraft) {
  const clean = (list: string[]) => list.map((x) => x.trim()).filter(Boolean);
  const cleanPairs = <T extends Record<string, string>>(list: T[]) =>
    list.filter((x) => Object.values(x).some((v) => v.trim()));

  return {
    slug: draft.slug.trim(),
    code: draft.code.trim().toUpperCase(),
    title: draft.title.trim(),
    summary: draft.summary.trim(),
    lead: draft.lead.trim(),
    intro: clean(draft.intro),
    steps: cleanPairs(draft.steps),
    use_cases: clean(draft.useCases),
    outputs: clean(draft.outputs),
    spec: { label: draft.spec.label.trim(), value: draft.spec.value.trim() },
    details: cleanPairs(draft.details),
    faq: cleanPairs(draft.faq),
    icon: draft.icon.trim(),
    media: {
      kind: draft.media.kind,
      src: draft.media.src.trim(),
      poster: draft.media.poster.trim(),
      alt: draft.media.alt.trim(),
    },
    published: draft.published,
  };
}

export async function saveService(draft: ServiceDraft): Promise<ActionResult> {
  await requireAdmin();

  const problem = validate(draft);
  if (problem) return { ok: false, error: problem };

  const supabase = await createSessionClient();
  const row = toRow(draft);

  if (draft.id) {
    const { error } = await supabase.from("services").update(row).eq("id", draft.id);
    if (error) return { ok: false, error: friendly(error.message) };
    revalidateServiceContent();
    return { ok: true, id: draft.id };
  }

  /* Yeni kayit listenin sonuna gidiyor. */
  const { data: last } = await supabase
    .from("services")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data, error } = await supabase
    .from("services")
    .insert({ ...row, sort_order: Number(last?.sort_order ?? 0) + 10 })
    .select("id")
    .single();

  if (error) return { ok: false, error: friendly(error.message) };

  revalidateServiceContent();
  return { ok: true, id: data.id as string };
}

export async function deleteService(id: string): Promise<void> {
  await requireAdmin();

  const supabase = await createSessionClient();
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) throw new Error(friendly(error.message));

  revalidateServiceContent();
  redirect("/admin/hizmetler");
}

export async function setPublished(id: string, published: boolean): Promise<void> {
  await requireAdmin();

  const supabase = await createSessionClient();
  const { error } = await supabase.from("services").update({ published }).eq("id", id);
  if (error) throw new Error(friendly(error.message));

  revalidateServiceContent();
  revalidatePath("/admin/hizmetler");
}

/** Listedeki siralamayi kaydeder. Sirali id dizisi bekliyor. */
export async function reorderServices(ids: string[]): Promise<void> {
  await requireAdmin();

  const supabase = await createSessionClient();

  /* 10'ar artan degerler: aralara elle kayit sikistirmak gerekirse yer var. */
  for (const [index, id] of ids.entries()) {
    const { error } = await supabase
      .from("services")
      .update({ sort_order: (index + 1) * 10 })
      .eq("id", id);
    if (error) throw new Error(friendly(error.message));
  }

  revalidateServiceContent();
  revalidatePath("/admin/hizmetler");
}

/** Postgres hatalarini panelde okunur hale getiriyor. */
function friendly(message: string): string {
  if (message.includes("services_slug_key") || message.includes("duplicate key"))
    return "Bu URL adresi (slug) başka bir hizmette kullanılıyor.";
  if (message.includes("row-level security"))
    return "Bu işlem için yetkiniz yok. Oturumunuz düşmüş olabilir, çıkış yapıp tekrar girin.";
  return message;
}

/**
 * Ilk aktarim: src/data/services.ts icerigini veritabanina tasir.
 *
 * Ayri bir script yerine panele konuldu. Sebebi guvenlik: script,
 * RLS'i tamamen atlayan service_role anahtarina ihtiyac duyardi ve o
 * anahtarin bir .env dosyasinda dolasmasi gereksiz bir risk. Burada
 * yazma yetkisi zaten oturum acmis yoneticinin kendi oturumundan
 * geliyor, ayni RLS kurallarina tabi.
 *
 * Ayni slug varsa DOKUNMUYOR: yanlislikla ikinci kez calistirmak
 * panelden yapilmis duzenlemeleri silmemeli.
 */
export async function importSeedContent(): Promise<{ inserted: number; skipped: number }> {
  await requireAdmin();

  const supabase = await createSessionClient();

  const { data: existing, error: readError } = await supabase.from("services").select("slug");
  if (readError) throw new Error(friendly(readError.message));

  const taken = new Set((existing ?? []).map((r) => r.slug as string));
  const rows = seedServices
    .map((s, i) => ({ service: s, order: (i + 1) * 10 }))
    .filter(({ service }) => !taken.has(service.slug))
    .map(({ service, order }) => ({
      slug: service.slug,
      code: service.code,
      title: service.title,
      summary: service.summary,
      lead: service.lead,
      intro: service.intro,
      steps: service.steps,
      use_cases: service.useCases,
      outputs: service.outputs,
      spec: service.spec,
      details: service.details,
      faq: service.faq,
      icon: service.icon,
      media: {
        kind: service.media.kind,
        src: service.media.src ?? "",
        poster: service.media.poster ?? "",
        alt: service.media.alt,
      },
      sort_order: order,
      published: true,
    }));

  if (rows.length > 0) {
    const { error } = await supabase.from("services").insert(rows);
    if (error) throw new Error(friendly(error.message));
    revalidateServiceContent();
  }

  revalidatePath("/admin/hizmetler");
  revalidatePath("/admin");

  return { inserted: rows.length, skipped: seedServices.length - rows.length };
}
