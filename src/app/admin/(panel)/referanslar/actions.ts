"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { createSessionClient } from "@/lib/supabase/server";
import { PARTNERS_TAG } from "@/lib/content/partners";
import type { PartnerDraft } from "@/data/partners";

export type PartnerActionResult = { ok: true; id: string } | { ok: false; error: string };

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function validWebUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function validLogoSource(value: string): boolean {
  return (value.startsWith("/") && !value.startsWith("//")) || validWebUrl(value);
}

function validate(draft: PartnerDraft): string | null {
  if (!draft || typeof draft !== "object") return "Referans bilgileri geçersiz.";
  const textFields: (keyof PartnerDraft)[] = [
    "name",
    "logoSrc",
    "website",
    "role",
    "serviceSlug",
    "productName",
    "productUrl",
    "productDescription",
  ];
  if (!textFields.every((field) => typeof draft[field] === "string"))
    return "Referans metin alanları geçersiz.";
  if (typeof draft.featured !== "boolean" || typeof draft.published !== "boolean")
    return "Yayın ayarları geçersiz.";
  if (!draft.name.trim()) return "Kurum adı boş olamaz.";
  if (draft.name.trim().length > 120) return "Kurum adı en fazla 120 karakter olabilir.";
  if (!draft.role?.trim()) return "Açıklama boş olamaz.";
  if (!draft.logoSrc?.trim() || !validLogoSource(draft.logoSrc.trim()))
    return "Logo yükleyin veya geçerli bir görsel adresi girin.";
  if (draft.website.trim() && !validWebUrl(draft.website.trim()))
    return "Web sitesi http:// veya https:// ile başlamalı.";
  if (!Number.isInteger(draft.logoWidth) || draft.logoWidth < 1 || draft.logoWidth > 10000)
    return "Logo genişliği 1 ile 10000 arasında olmalı.";
  if (!Number.isInteger(draft.logoHeight) || draft.logoHeight < 1 || draft.logoHeight > 10000)
    return "Logo yüksekliği 1 ile 10000 arasında olmalı.";
  if (!Number.isInteger(draft.sortOrder) || draft.sortOrder < 0)
    return "Sıralama sıfır veya daha büyük bir tam sayı olmalı.";

  const productValues = [
    draft.productName.trim(),
    draft.productUrl.trim(),
    draft.productDescription.trim(),
  ];
  if (productValues.some(Boolean) && !productValues.every(Boolean))
    return "Ürün bilgileri için ad, adres ve açıklama alanlarının üçünü de doldurun.";
  if (draft.productUrl.trim() && !validWebUrl(draft.productUrl.trim()))
    return "Ürün adresi http:// veya https:// ile başlamalı.";

  if (draft.id !== null && !ID_PATTERN.test(draft.id))
    return "Referans kimliği geçersiz.";
  if (draft.serviceSlug.trim() && !ID_PATTERN.test(draft.serviceSlug.trim()))
    return "Hizmet adresi geçersiz.";
  return null;
}

function revalidatePartnerContent() {
  revalidateTag(PARTNERS_TAG, { expire: 0 });
  revalidatePath("/");
  revalidatePath("/referanslar");
  revalidatePath("/hizmetler/[slug]", "page");
  revalidatePath("/llms.txt");
  revalidatePath("/admin/referanslar");
}

export async function savePartner(draft: PartnerDraft): Promise<PartnerActionResult> {
  await requireAdmin();

  const problem = validate(draft);
  if (problem) return { ok: false, error: problem };

  const supabase = await createSessionClient();
  const serviceSlug = draft.serviceSlug.trim();
  if (serviceSlug) {
    const { data, error } = await supabase
      .from("services")
      .select("slug")
      .eq("slug", serviceSlug)
      .maybeSingle();
    if (error) return { ok: false, error: `Hizmet doğrulanamadı: ${error.message}` };
    if (!data) return { ok: false, error: "Bu adresle eşleşen bir hizmet bulunamadı." };
  }

  const id = draft.id ?? slugify(draft.name);
  if (!id) return { ok: false, error: "Kurum adından geçerli bir referans adresi üretilemedi." };

  const productProvided = Boolean(draft.productName.trim());
  const row = {
    id,
    name: draft.name.trim(),
    logo_src: draft.logoSrc.trim(),
    logo_width: draft.logoWidth,
    logo_height: draft.logoHeight,
    website: draft.website.trim() || null,
    role: draft.role.trim(),
    service_slug: serviceSlug || null,
    product_name: productProvided ? draft.productName.trim() : null,
    product_url: productProvided ? draft.productUrl.trim() : null,
    product_description: productProvided ? draft.productDescription.trim() : null,
    featured: draft.featured,
    published: draft.published,
    sort_order: draft.sortOrder,
  };

  const { error } = draft.id
    ? await supabase.from("partners").update(row).eq("id", draft.id)
    : await supabase.from("partners").insert(row);

  if (error) {
    if (error.message.includes("duplicate key"))
      return { ok: false, error: "Bu adresten bir referans zaten var; kurum adını değiştirin." };
    return { ok: false, error: error.message };
  }

  revalidatePartnerContent();
  return { ok: true, id };
}

export async function deletePartner(id: string): Promise<void> {
  await requireAdmin();
  if (!ID_PATTERN.test(id)) throw new Error("Referans kimliği geçersiz.");

  const supabase = await createSessionClient();
  const { error } = await supabase.from("partners").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePartnerContent();
  redirect("/admin/referanslar");
}
