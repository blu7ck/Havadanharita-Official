import "server-only";
import { createSessionClient } from "@/lib/supabase/server";
import type { PartnerDraft } from "@/data/partners";

export const MISSING_PARTNERS_TABLE = "REFERANSLAR_TABLOSU_YOK";

function isMissingTable(message: string): boolean {
  return (
    message.includes("does not exist") ||
    message.includes("Could not find the table") ||
    message.includes("schema cache")
  );
}

export async function listPartnersForAdmin(): Promise<PartnerDraft[]> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("partners")
    .select(
      "id, name, logo_src, logo_width, logo_height, website, role, service_slug, product_name, product_url, product_description, featured, published, sort_order"
    )
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    if (isMissingTable(error.message)) throw new Error(MISSING_PARTNERS_TABLE);
    throw new Error(`Referanslar okunamadı: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: row.id as string,
    name: row.name as string,
    logoSrc: row.logo_src as string,
    logoWidth: Number(row.logo_width ?? 1000),
    logoHeight: Number(row.logo_height ?? 300),
    website: (row.website as string | null) ?? "",
    role: row.role as string,
    serviceSlug: (row.service_slug as string | null) ?? "",
    productName: (row.product_name as string | null) ?? "",
    productUrl: (row.product_url as string | null) ?? "",
    productDescription: (row.product_description as string | null) ?? "",
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    sortOrder: Number(row.sort_order ?? 0),
  }));
}
