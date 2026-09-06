"use client";

import { useRef, useState, useTransition } from "react";
import { talepGonder } from "@/app/iletisim/actions";
import { company } from "@/data/company";

/**
 * Teklif formu.
 *
 * Gonderim bir sunucu eylemine bagli (bkz. app/iletisim/actions.ts):
 * talep once Supabase'e yaziliyor, sonra bildirim maili gidiyor. Mail
 * gitmese bile talep kayitli oldugu icin ziyaretciye "aldik" demek
 * dogru.
 *
 * `useTransition` + kendi durumu: form gonderilirken buton kilitleniyor,
 * cift tiklama iki kayit olusturmuyor.
 */
const FIELDS = [
  { name: "ad", label: "Ad Soyad", type: "text", required: true, autoComplete: "name" },
  { name: "kurum", label: "Kurum", type: "text", required: false, autoComplete: "organization" },
  { name: "eposta", label: "E-posta", type: "email", required: true, autoComplete: "email" },
  { name: "telefon", label: "Telefon", type: "tel", required: false, autoComplete: "tel" },
] as const;

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [gonderildi, setGonderildi] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [bekliyor, basla] = useTransition();

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const veri = new FormData(e.currentTarget);
    setHata(null);

    basla(async () => {
      const sonuc = await talepGonder(veri);
      if (!sonuc.ok) {
        setHata(sonuc.error);
        return;
      }
      setGonderildi(true);
      formRef.current?.reset();
    });
  }

  if (gonderildi) {
    return (
      <div
        role="status"
        className="mt-6 rounded-2xl border border-brand/30 bg-brand/[0.04] p-6"
      >
        <h3 className="font-display text-[1.0625rem] font-semibold text-paper">
          Talebiniz bize ulaştı.
        </h3>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-smoke">
          En kısa sürede dönüş yapacağız. Acele bir işse{" "}
          <a
            href={company.phone.href}
            className="text-brand transition-colors hover:text-brand-bright
                       outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {company.phone.display}
          </a>{" "}
          numarasından ulaşabilirsiniz.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} className="mt-6 flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <label key={f.name} className="flex flex-col gap-1.5">
            <span className="tech-label">
              {f.label}
              {f.required && <span className="text-brand"> *</span>}
            </span>
            <input
              name={f.name}
              type={f.type}
              required={f.required}
              autoComplete={f.autoComplete}
              data-lidar-target
              className="rounded-lg border border-ash/70 bg-black/50 px-3.5 py-2.5 text-[0.875rem] text-paper
                         placeholder:text-steel transition-colors focus:border-brand/70
                         outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            />
          </label>
        ))}
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="tech-label">Saha ve talep</span>
        <textarea
          name="mesaj"
          rows={5}
          data-lidar-target
          placeholder="Alanın konumu, yaklaşık büyüklüğü ve istediğiniz çıktı (ortofoto, nokta bulutu, hacim raporu…)"
          className="resize-y rounded-lg border border-ash/70 bg-black/50 px-3.5 py-2.5 text-[0.875rem] leading-relaxed
                     text-paper placeholder:text-steel transition-colors focus:border-brand/70
                     outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        />
      </label>

      {/* Bal kupu: ekranda yok, ekran okuyucuda yok, sekme sirasinda yok.
          Otomatik doldurucular yine de goruyor ve dolduruyor; dolu gelen
          gonderim sessizce yutuluyor (bkz. actions.ts). */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label>
          Web siteniz
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={bekliyor}
          data-lidar-target
          className="rounded-full bg-brand px-6 py-3 font-display text-[0.6875rem] font-bold uppercase tracking-[0.16em]
                     text-void transition-colors hover:bg-brand-bright active:scale-[0.99]
                     disabled:cursor-not-allowed disabled:opacity-60
                     outline-none focus-visible:ring-2 focus-visible:ring-paper"
        >
          {bekliyor ? "Gönderiliyor…" : "Gönder"}
        </button>

        {hata && (
          <p role="alert" className="text-[0.8125rem] leading-relaxed text-red-300">
            {hata}
          </p>
        )}
      </div>

      <p className="text-[0.75rem] leading-relaxed text-steel">
        Formu gönderdiğinizde ad, e-posta ve iletmek istediğiniz bilgiler talebinizi
        yanıtlamak amacıyla kaydedilir; üçüncü taraflarla paylaşılmaz.
      </p>
    </form>
  );
}
