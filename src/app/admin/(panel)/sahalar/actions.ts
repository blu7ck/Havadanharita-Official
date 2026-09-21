"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { createSessionClient } from "@/lib/supabase/server";
import { CITIES_TAG } from "@/lib/content/cities";
import { parseCartaXShareId } from "@/components/cartax/CartaXEmbed";
import type { CityDraft } from "@/lib/content/city-draft";
import { cities as seedCities } from "@/data/cities";

/**
 * Saha ve proje yazma islemleri.
 *
 * Hizmetlerdeki desenin aynisi: her eylem `requireAdmin()` ile basliyor
 * (sunucu eylemleri disaridan cagrilabilir uc noktalardir), ikinci
 * savunma hatti veritabanindaki RLS kurallari.
 */

export type ActionResult = { ok: true; id: string } | { ok: false; error: string };

function revalidateCityContent() {
  revalidateTag(CITIES_TAG, { expire: 0 });
  revalidatePath("/");
  revalidatePath("/projeler");
  revalidatePath("/projeler/[slug]", "page");
  revalidatePath("/hizmetler/[slug]", "page");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const TR_MAP: Record<string, string> = {
  Ç: "c", Ğ: "g", İ: "i", I: "i", Ö: "o", Ş: "s", Ü: "u",
  ç: "c", ğ: "g", ı: "i", i: "i", ö: "o", ş: "s", ü: "u",
};

/* Migration'daki SQL uretimiyle AYNI kural: once Turkce harfler
   esleniyor, sonra kucultuluyor. Ters sirada 'İ' birlesik noktali bir
   harfe donusup adresi bozuyor. Iki taraf ayni sonucu vermeli - aksi
   halde yedege dusuldugunde adresler tutmaz. */
function slugify(input: string): string {
  return input
    .replace(/[ÇĞİIÖŞÜçğıiöşü]/g, (ch) => TR_MAP[ch] ?? ch)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Elle girilmemisse sehir adi + is basligindan uretir. */
function projectSlug(
  draft: CityDraft,
  project: CityDraft["projects"][number],
  index: number
): string | null {
  const manual = slugify(project.slug);
  if (manual) return manual;

  const generated = slugify(`${draft.name}-${project.title}`);
  if (!generated) return null;

  /* Ayni sahada ayni baslikli iki is varsa adresleri cakismasin. */
  const twin = draft.projects.findIndex(
    (other) => !slugify(other.slug) && slugify(`${draft.name}-${other.title}`) === generated
  );
  return twin === index ? generated : `${generated}-${index + 1}`;
}

function validate(draft: CityDraft): string | null {
  if (!draft.name.trim()) return "Şehir adı boş olamaz.";
  if (!SLUG_PATTERN.test(draft.slug))
    return "Adres yalnızca küçük harf, rakam ve tire içerebilir (örnek: gaziantep).";

  const lat = Number(draft.lat);
  const lon = Number(draft.lon);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return "Enlem -90 ile 90 arasında olmalı.";
  if (!Number.isFinite(lon) || lon < -180 || lon > 180)
    return "Boylam -180 ile 180 arasında olmalı.";

  for (const [i, p] of draft.projects.entries()) {
    if (!p.title.trim()) return `${i + 1}. işin başlığı boş.`;
    if (p.year && !/^\d{4}$/.test(p.year.trim())) return `${i + 1}. işin yılı dört haneli olmalı.`;
    if (p.media.src.trim() && !p.media.alt.trim())
      return `${i + 1}. işe görsel eklenmiş ama açıklaması yazılmamış.`;
    if (p.slug.trim() && !SLUG_PATTERN.test(p.slug.trim()))
      return `${i + 1}. işin sayfa adresi yalnızca küçük harf, rakam ve tire içerebilir.`;
  }
  return null;
}

/**
 * Sahayi ve projelerini birlikte kaydeder.
 *
 * Projeler "sil ve yeniden yaz" yerine tek tek eslestiriliyor: formda
 * duran kayitlar guncelleniyor, yenileri ekleniyor, formdan cikarilanlar
 * siliniyor. Boylece proje kimlikleri sabit kaliyor - ileride bir projeye
 * dogrudan baglanti verildiginde (embed, paylasim) o baglanti her
 * kaydetmede kirilmazdi.
 */
export async function saveCity(draft: CityDraft): Promise<ActionResult> {
  await requireAdmin();

  const problem = validate(draft);
  if (problem) return { ok: false, error: problem };

  const supabase = await createSessionClient();

  const cityRow = {
    slug: draft.slug.trim(),
    name: draft.name.trim(),
    lat: Number(draft.lat),
    lon: Number(draft.lon),
    published: draft.published,
  };

  let cityId = draft.id;

  if (cityId) {
    const { error } = await supabase.from("cities").update(cityRow).eq("id", cityId);
    if (error) return { ok: false, error: friendly(error.message) };
  } else {
    const { data: last } = await supabase
      .from("cities")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data, error } = await supabase
      .from("cities")
      .insert({ ...cityRow, sort_order: Number(last?.sort_order ?? 0) + 10 })
      .select("id")
      .single();

    if (error) return { ok: false, error: friendly(error.message) };
    cityId = data.id as string;
  }

  /* --- projeler --- */
  const { data: existing, error: readError } = await supabase
    .from("projects")
    .select("id")
    .eq("city_id", cityId);
  if (readError) return { ok: false, error: friendly(readError.message) };

  const kept = new Set(draft.projects.map((p) => p.id).filter(Boolean) as string[]);
  const removed = (existing ?? []).map((r) => r.id as string).filter((id) => !kept.has(id));

  if (removed.length > 0) {
    const { error } = await supabase.from("projects").delete().in("id", removed);
    if (error) return { ok: false, error: friendly(error.message) };
  }

  for (const [index, p] of draft.projects.entries()) {
    /* Bos birakilabilir; dolu ama kimlik cikmiyorsa kaydi sessizce
       dusurmek yerine yoneticiye soyluyoruz - yanlis yapistirilmis bir
       kod sessizce kaybolursa gorutuleyicinin neden cikmadigi anlasilmaz. */
    const cartaxShareId = p.cartaxShare.trim() ? parseCartaXShareId(p.cartaxShare) : null;
    if (p.cartaxShare.trim() && !cartaxShareId) {
      return {
        ok: false,
        error: `"${p.title.trim() || "Adsiz proje"}" icin CartaX paylasim kimligi okunamadi. CartaX'teki "Gom" sekmesinden aldiginiz kodu ya da paylasim kimligini yapistirin.`,
      };
    }

    const row = {
      city_id: cityId,
      service_id: p.serviceId,
      slug: projectSlug(draft, p, index),
      title: p.title.trim(),
      summary: p.summary.trim(),
      description: p.description.trim(),
      client: p.client.trim(),
      year: p.year.trim() ? Number(p.year) : null,
      area: p.area.trim(),
      /* Medya opsiyonel: dosya yoksa null yaziliyor, bos nesne degil.
         Site tarafi "media var mi" diye bakiyor. */
      media: p.media.src.trim()
        ? {
            kind: p.media.kind,
            src: p.media.src.trim(),
            poster: p.media.poster.trim(),
            alt: p.media.alt.trim(),
          }
        : null,
      /* Yonetici link, tam <iframe> kodu ya da ciplak kimlik yapistirabilir;
         veritabanina YALNIZCA paylasim kimligi yaziliyor. Ham kod saklanirsa
         sayfa verisiyle birlikte HTML kaynagina da giriyor ve orada eskimis
         bir adres olarak duruyor (CartaX alan adi degisince yasandi). */
      cartax_share: cartaxShareId,
      sort_order: (index + 1) * 10,
      published: p.published,
    };

    const { error } = p.id
      ? await supabase.from("projects").update(row).eq("id", p.id)
      : await supabase.from("projects").insert(row);

    if (error) return { ok: false, error: friendly(error.message) };
  }

  revalidateCityContent();
  return { ok: true, id: cityId };
}

export async function deleteCity(id: string): Promise<void> {
  await requireAdmin();

  const supabase = await createSessionClient();
  /* Projeler on delete cascade ile birlikte gidiyor. */
  const { error } = await supabase.from("cities").delete().eq("id", id);
  if (error) throw new Error(friendly(error.message));

  revalidateCityContent();
  redirect("/admin/sahalar");
}

export async function setCityPublished(id: string, published: boolean): Promise<void> {
  await requireAdmin();

  const supabase = await createSessionClient();
  const { error } = await supabase.from("cities").update({ published }).eq("id", id);
  if (error) throw new Error(friendly(error.message));

  revalidateCityContent();
  revalidatePath("/admin/sahalar");
}

export async function reorderCities(ids: string[]): Promise<void> {
  await requireAdmin();

  const supabase = await createSessionClient();
  for (const [index, id] of ids.entries()) {
    const { error } = await supabase
      .from("cities")
      .update({ sort_order: (index + 1) * 10 })
      .eq("id", id);
    if (error) throw new Error(friendly(error.message));
  }

  revalidateCityContent();
  revalidatePath("/admin/sahalar");
}

/**
 * Ilk aktarim: src/data/cities.ts icerigini veritabanina tasir.
 *
 * Yontem baglantisi slug uzerinden cozuluyor - yedek dosya slug tutuyor,
 * veritabani kimlik. Karsiligi bulunamayan yontem null biraliyor, kayit
 * yine de aktariliyor.
 *
 * Ayni adrese sahip saha varsa DOKUNMUYOR: ikinci kez calistirmak
 * panelden yapilmis duzenlemeleri silmemeli.
 */
export async function importSeedCities(): Promise<{ inserted: number; skipped: number }> {
  await requireAdmin();

  const supabase = await createSessionClient();

  const { data: existing, error: readError } = await supabase.from("cities").select("slug");
  if (readError) throw new Error(friendly(readError.message));

  const { data: services, error: serviceError } = await supabase.from("services").select("id, slug");
  if (serviceError) throw new Error(friendly(serviceError.message));

  const serviceIdBySlug = new Map(
    (services ?? []).map((s) => [s.slug as string, s.id as string])
  );
  const taken = new Set((existing ?? []).map((r) => r.slug as string));
  const pending = seedCities.filter((c) => !taken.has(c.slug));

  for (const [index, city] of pending.entries()) {
    const { data: inserted, error } = await supabase
      .from("cities")
      .insert({
        slug: city.slug,
        name: city.name,
        lat: city.lat,
        lon: city.lon,
        sort_order: (index + 1) * 10,
        published: true,
      })
      .select("id")
      .single();

    if (error) throw new Error(friendly(error.message));

    const rows = city.projects.map((p, i) => ({
      city_id: inserted.id as string,
      service_id: serviceIdBySlug.get(p.serviceSlug) ?? null,
      /* Yedek veri adresleri kendi icinde uretiyor (bkz. data/cities.ts);
         ayni kural burada da gecerli, iki taraf ayni adresi verir. */
      slug: p.slug || null,
      title: p.title,
      summary: p.summary,
      description: p.description,
      client: p.client ?? "",
      year: p.year,
      area: p.area,
      media: null,
      cartax_share: null,
      sort_order: (i + 1) * 10,
      published: true,
    }));

    if (rows.length > 0) {
      const { error: projectError } = await supabase.from("projects").insert(rows);
      if (projectError) throw new Error(friendly(projectError.message));
    }
  }

  if (pending.length > 0) revalidateCityContent();
  revalidatePath("/admin/sahalar");

  return { inserted: pending.length, skipped: seedCities.length - pending.length };
}

function friendly(message: string): string {
  if (message.includes("projects_slug_uidx"))
    return "Bir işin sayfa adresi başka bir işte kullanılıyor. O işin adres alanını elle değiştirin.";
  if (message.includes("cities_slug_key") || message.includes("duplicate key"))
    return "Bu adres başka bir sahada kullanılıyor.";
  if (message.includes("row-level security"))
    return "Bu işlem için yetkiniz yok. Oturumunuz düşmüş olabilir, çıkış yapıp tekrar girin.";
  return message;
}
