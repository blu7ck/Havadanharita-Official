"use server";

import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import { company } from "@/data/company";

/**
 * Teklif formunun gonderimi.
 *
 * SIRA ONEMLI: once veritabanina yaziliyor, sonra bildirim maili.
 * Mail saglayicisi cevap vermezse ya da anahtar suresi dolarsa talep
 * yine de kayitli - musteriden gelen bir istegin bir dis servisin
 * calismasina bagli olmasi kabul edilemez. Ziyaretciye "aldik" demek
 * icin kayit yeterli; mail yalnizca bir bildirim.
 *
 * Yazma ANON anahtarla yapiliyor cunku formu dolduran kisi oturum acmis
 * degil. Tablonun RLS'i buna gore: anon YALNIZCA ekleyebiliyor, okuyup
 * degistiremiyor (bkz. 20260906_talepler.sql).
 */

export type TalepSonuc = { ok: true } | { ok: false; error: string };

/* Resend'e HTTP ile gidiliyor; paket eklemenin karsiligi tek bir POST
   icin bagimlilik ve derleme yuku olurdu. */
const RESEND_UC = "https://api.resend.com/emails";

const eposta = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const kirp = (v: FormDataEntryValue | null, sinir: number) =>
  typeof v === "string" ? v.trim().slice(0, sinir) : "";

export async function talepGonder(form: FormData): Promise<TalepSonuc> {
  /* Bal kupu: gercek ziyaretci bu alani goremiyor (CSS ile gizli),
     otomatik doldurucular gorup dolduruyor. Dolu geldiyse sessizce
     basarili donuluyor - bota "yakalandin" demenin anlami yok. */
  if (kirp(form.get("website"), 200)) return { ok: true };

  const ad = kirp(form.get("ad"), 120);
  const kurum = kirp(form.get("kurum"), 160);
  const adres = kirp(form.get("eposta"), 200);
  const telefon = kirp(form.get("telefon"), 40);
  const mesaj = kirp(form.get("mesaj"), 4000);

  if (!ad) return { ok: false, error: "Ad soyad boş olamaz." };
  if (!eposta.test(adres)) return { ok: false, error: "E-posta adresi geçerli görünmüyor." };

  if (!isSupabaseConfigured) {
    console.error("[talep] Supabase tanımlı değil, kayıt yapılamadı.");
    return {
      ok: false,
      error: `Şu an kaydedemiyoruz. Doğrudan ${company.email} adresine yazabilirsiniz.`,
    };
  }

  const supabase = createPublicClient();
  const { error } = await supabase
    .from("talepler")
    .insert({ ad, kurum, eposta: adres, telefon, mesaj });

  if (error) {
    console.error("[talep] kayıt başarısız:", error.message);
    return {
      ok: false,
      error: `Kaydedilemedi. Doğrudan ${company.email} adresine yazabilirsiniz.`,
    };
  }

  /* Bildirim: basarisiz olursa ziyaretciye yansitilmiyor, talep zaten
     kayitli. Yalnizca sunucu gunlugune dusuyor. */
  await bildirimGonder({ ad, kurum, adres, telefon, mesaj });

  return { ok: true };
}

async function bildirimGonder(t: {
  ad: string;
  kurum: string;
  adres: string;
  telefon: string;
  mesaj: string;
}) {
  const anahtar = process.env.RESEND_API_KEY;
  const gonderen = process.env.TALEP_GONDEREN;
  const alici = process.env.TALEP_ALICI;

  /* Uclusu birden tanimli degilse bildirim adimi atlanıyor. Bu bir hata
     degil: yerelde ve preview'da mail gondermek istemiyoruz, talep yine
     de kaydediliyor ve panelde gorunuyor. */
  if (!anahtar || !gonderen || !alici) return;

  const satirlar = [
    ["Ad Soyad", t.ad],
    ["Kurum", t.kurum],
    ["E-posta", t.adres],
    ["Telefon", t.telefon],
  ].filter(([, v]) => v);

  const govde =
    satirlar.map(([k, v]) => `${k}: ${v}`).join("\n") +
    (t.mesaj ? `\n\nSaha ve talep:\n${t.mesaj}` : "") +
    `\n\n—\nhavadanharita.com iletişim formu`;

  try {
    const cevap = await fetch(RESEND_UC, {
      method: "POST",
      headers: { Authorization: `Bearer ${anahtar}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: gonderen,
        to: [alici],
        /* Cevapla dendiginde dogrudan talebi gonderen kisiye gitsin. */
        reply_to: t.adres,
        subject: `Yeni teklif talebi — ${t.ad}${t.kurum ? ` (${t.kurum})` : ""}`,
        text: govde,
      }),
    });

    if (!cevap.ok) {
      console.error("[talep] bildirim gönderilemedi:", cevap.status, await cevap.text());
    }
  } catch (e) {
    console.error("[talep] bildirim isteği başarısız:", e instanceof Error ? e.message : e);
  }
}
