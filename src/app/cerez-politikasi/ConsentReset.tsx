"use client";

import { useEffect, useState } from "react";
import { clearStoredConsent } from "@/components/analytics/Analytics";

/**
 * Verilmis cerez kararini geri alma.
 *
 * KVKK acisindan onemli: onayin verilmesi kadar GERI ALINMASI da ayni
 * kolaylikta olmali. Karar tarayicidaki yerel depolamada duruyor; burasi
 * onu siliyor ve sayfayi yeniliyor, band tekrar cikiyor.
 */
export function ConsentReset() {
  const [choice, setChoice] = useState<string | null>(null);

  useEffect(() => {
    try {
      setChoice(window.localStorage.getItem("hh-cerez-onayi"));
    } catch {
      setChoice(null);
    }
  }, []);

  if (choice === null) {
    return (
      <p className="text-[0.875rem] leading-relaxed text-smoke">
        Bu tarayıcıda henüz bir tercih kaydedilmemiş.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <p className="text-[0.875rem] text-smoke">
        Bu tarayıcıdaki tercihiniz:{" "}
        <span className="text-mist">{choice === "kabul" ? "Kabul edildi" : "Reddedildi"}</span>
      </p>
      <button
        type="button"
        onClick={() => {
          clearStoredConsent();
          window.location.reload();
        }}
        className="rounded-lg border border-ash px-4 py-2 text-[0.8125rem] text-mist
                   transition-colors hover:border-brand/50 hover:text-paper
                   outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        Tercihimi değiştir
      </button>
    </div>
  );
}
