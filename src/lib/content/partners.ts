import { unstable_cache } from "next/cache";
import { partners as seedPartners, type Partner } from "@/data/partners";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";

export const PARTNERS_TAG = "partners";

type PartnerRow = {
  id: string;
  name: string;
  logo_src: string;
  logo_width: number | null;
  logo_height: number | null;
  website: string | null;
  role: string;
  service_slug: string | null;
  product_name: string | null;
  product_url: string | null;
  product_description: string | null;
  featured: boolean;
  sort_order: number | null;
};

function rowToPartner(row: PartnerRow): Partner {
  const product =
    row.product_name && row.product_url && row.product_description
      ? {
          name: row.product_name,
          url: row.product_url,
          description: row.product_description,
        }
      : undefined;

  return {
    id: row.id,
    name: row.name,
    logo: {
      src: row.logo_src,
      width: row.logo_width ?? 1000,
      height: row.logo_height ?? 300,
    },
    website: row.website || undefined,
    role: row.role,
    serviceSlug: row.service_slug || undefined,
    product,
    featured: row.featured,
    order: row.sort_order ?? 0,
    published: true,
  };
}

async function fetchPartners(): Promise<Partner[]> {
  if (!isSupabaseConfigured) return seedPartners;

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("partners")
    .select(
      "id, name, logo_src, logo_width, logo_height, website, role, service_slug, product_name, product_url, product_description, featured, sort_order"
    )
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("[icerik] referanslar okunamadi, yerel yedek kullaniliyor:", error.message);
    return seedPartners;
  }

  return ((data ?? []) as unknown as PartnerRow[]).map(rowToPartner);
}

export const getPartners = unstable_cache(fetchPartners, ["partners:list:v1"], {
  tags: [PARTNERS_TAG],
});
