"use client";

import { useState, useTransition } from "react";
import { importSeedContent } from "./actions";

/**
 * Ilk kurulum dugmesi.
 *
 * Veritabani bosken gorunur. Mevcut on hizmeti (src/data/services.ts)
 * veritabanina tasiyor; ayni adrese sahip kayitlara dokunmuyor, yani
 * ikinci kez basmak zarar vermiyor.
 */
export function ImportSeed() {
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function run() {
    setError(null);
    setResult(null);

    startTransition(async () => {
      try {
        const { inserted, skipped } = await importSeedContent();
        setResult(
          inserted === 0
            ? "Aktarılacak yeni kayıt yok — hepsi zaten veritabanında."
            : `${inserted} hizmet aktarıldı${skipped > 0 ? `, ${skipped} tanesi zaten vardı` : ""}.`
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : "Aktarım başarısız.");
      }
    });
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={run}
        disabled={pending}
        className="rounded-lg bg-brand px-5 py-2.5 font-display text-[0.75rem] font-bold uppercase
                   tracking-[0.14em] text-void transition-colors hover:bg-brand-bright
                   disabled:cursor-not-allowed disabled:opacity-60
                   outline-none focus-visible:ring-2 focus-visible:ring-paper"
      >
        {pending ? "Aktarılıyor…" : "Mevcut içeriği aktar"}
      </button>

      {result && (
        <p role="status" className="mt-3 text-[0.8125rem] text-brand">
          {result} Sayfayı yenileyin.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-[0.8125rem] text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
