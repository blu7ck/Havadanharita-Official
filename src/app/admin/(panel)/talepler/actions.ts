"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { createSessionClient } from "@/lib/supabase/server";

/**
 * Talep yazma islemleri.
 *
 * Diger panel eylemleriyle ayni desen: `requireAdmin()` ile basliyor,
 * ikinci savunma hatti veritabanindaki RLS kurallari.
 *
 * Talepler onbellege alinmiyor - panelde her acilista taze okunuyor,
 * dolayisiyla burada `revalidateTag` yok, yalnizca sayfa tazeleniyor.
 */

export async function setTalepOkundu(id: string, okundu: boolean): Promise<void> {
  await requireAdmin();

  const supabase = await createSessionClient();
  const { error } = await supabase.from("talepler").update({ okundu }).eq("id", id);
  if (error) throw new Error(friendly(error.message));

  revalidatePath("/admin/talepler");
}

export async function deleteTalep(id: string): Promise<void> {
  await requireAdmin();

  const supabase = await createSessionClient();
  const { error } = await supabase.from("talepler").delete().eq("id", id);
  if (error) throw new Error(friendly(error.message));

  revalidatePath("/admin/talepler");
}

function friendly(message: string): string {
  if (message.includes("row-level security"))
    return "Bu işlem için yetkiniz yok. Oturumunuz düşmüş olabilir, çıkış yapıp tekrar girin.";
  if (message.includes("does not exist") || message.includes("schema cache"))
    return "Veritabanı tablosu bulunamadı. supabase/migrations/20260906_talepler.sql çalıştırılmalı.";
  return message;
}
