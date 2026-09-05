import { cache } from "react";
import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Veri erisim katmani (DAL).
 *
 * Yetki kontrolu VERIYE EN YAKIN yerde yapiliyor. proxy.ts sadece
 * "optimistik" bir kontrol yapiyor (cerezde oturum var mi) ve yalnizca
 * gereksiz sayfa yuklemesini onlemek icin; gercek karar burada veriliyor.
 * Her yonetim sayfasi ve her sunucu eylemi bunu cagirmak zorunda.
 *
 * `getUser()` kullaniliyor, `getSession()` DEGIL: getSession cerezdeki
 * jetona guvenir, getUser jetonu Supabase'e dogrulatir. Sunucu tarafinda
 * dogrulanmamis jetona guvenmek yetki atlatmaya acik kapi birakir.
 *
 * React `cache`: ayni render icinde birden fazla cagrilsa da tek istek.
 */
export type AdminSession = { userId: string; email: string };

export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  if (!isSupabaseConfigured) return null;

  const supabase = await createSessionClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;

  /* Auth'a kayitli olmak yonetici olmak degil. `admins` tablosunda karsiligi
     yoksa panele giremez - kayit oraya yalnizca Supabase panelinden elle
     eklenebiliyor (bkz. migrations/0001_content.sql). */
  const { data: admin } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!admin) return null;

  return { userId: user.id, email: user.email ?? "" };
});

/** Yonetim sayfalarinin ve sunucu eylemlerinin giris kapisi. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/giris");
  return session;
}
