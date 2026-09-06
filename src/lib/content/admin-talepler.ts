import "server-only";
import { createSessionClient } from "@/lib/supabase/server";

/**
 * Panelin talep okumasi.
 *
 * Oturumlu istemciyle: tablonun RLS'i okumayi yalnizca yoneticiye
 * aciyor (bkz. 20260906_talepler.sql). Anon anahtarla okunamaz -
 * talepler kisisel veri.
 */

export const MISSING_TALEP_TABLE = "TALEP_TABLOSU_YOK";

function isMissingTable(message: string) {
  return (
    message.includes("does not exist") ||
    message.includes("Could not find the table") ||
    message.includes("schema cache")
  );
}

export type Talep = {
  id: string;
  ad: string;
  kurum: string;
  eposta: string;
  telefon: string;
  mesaj: string;
  okundu: boolean;
  createdAt: string;
};

export async function listTalepler(): Promise<Talep[]> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("talepler")
    .select("id, ad, kurum, eposta, telefon, mesaj, okundu, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    if (isMissingTable(error.message)) throw new Error(MISSING_TALEP_TABLE);
    throw new Error(`Talepler okunamadı: ${error.message}`);
  }

  return (data ?? []).map((r) => ({
    id: r.id as string,
    ad: (r.ad as string) ?? "",
    kurum: (r.kurum as string) ?? "",
    eposta: (r.eposta as string) ?? "",
    telefon: (r.telefon as string) ?? "",
    mesaj: (r.mesaj as string) ?? "",
    okundu: Boolean(r.okundu),
    createdAt: r.created_at as string,
  }));
}
