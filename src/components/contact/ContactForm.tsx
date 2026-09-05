"use client";

import { useState } from "react";

/**
 * Teklif formu.
 *
 * SU AN GONDERIM YOK: backend asamasinda bir sunucu eylemine baglanacak
 * (dogrulama + e-posta/kayit). Buton sessizce basarili gostermek yerine
 * durumu acikca soyluyor - prototipi deneyen birinin mesajinin bir yere
 * gittigini sanmamasi icin.
 */
const FIELDS = [
  { name: "ad", label: "Ad Soyad", type: "text", required: true, autoComplete: "name" },
  { name: "kurum", label: "Kurum", type: "text", required: false, autoComplete: "organization" },
  { name: "eposta", label: "E-posta", type: "email", required: true, autoComplete: "email" },
  { name: "telefon", label: "Telefon", type: "tel", required: false, autoComplete: "tel" },
] as const;

export function ContactForm() {
  const [notice, setNotice] = useState(false);

  return (
    <form
      className="mt-6 flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setNotice(true);
      }}
    >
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

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          data-lidar-target
          className="rounded-full bg-brand px-6 py-3 font-display text-[0.6875rem] font-bold uppercase tracking-[0.16em]
                     text-void transition-colors hover:bg-brand-bright active:scale-[0.99]
                     outline-none focus-visible:ring-2 focus-visible:ring-paper"
        >
          Gönder
        </button>
        {notice && (
          <p role="status" className="text-[0.8125rem] text-brand">
            Form altyapısı henüz bağlanmadı — bu aşamada mesaj iletilmiyor.
            Şimdilik e-posta ya da telefonla ulaşabilirsiniz.
          </p>
        )}
      </div>
    </form>
  );
}
