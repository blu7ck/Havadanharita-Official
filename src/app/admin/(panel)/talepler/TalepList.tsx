"use client";

import { useState, useTransition } from "react";
import type { Talep } from "@/lib/content/admin-talepler";
import { setTalepOkundu, deleteTalep } from "./actions";

/**
 * Gelen talepler.
 *
 * Okunmamislar USTTE degil, kendi sirasinda duruyor - gelis sirasi
 * korunuyor ve okunmamis olan sol kenardaki sari cizgiyle isaretleniyor.
 * Listeyi duruma gore yeniden siralamak, bir kaydi okundu isaretleyince
 * gozun onunde yer degistirmesine yol aciyordu.
 */
export function TalepList({ talepler }: { talepler: Talep[] }) {
  const [liste, setListe] = useState(talepler);
  const [hata, setHata] = useState<string | null>(null);
  const [bekliyor, basla] = useTransition();

  function okunduDegistir(t: Talep) {
    const onceki = liste;
    setListe((l) => l.map((x) => (x.id === t.id ? { ...x, okundu: !x.okundu } : x)));
    setHata(null);
    basla(async () => {
      try {
        await setTalepOkundu(t.id, !t.okundu);
      } catch (e) {
        setListe(onceki);
        setHata(e instanceof Error ? e.message : "Değiştirilemedi.");
      }
    });
  }

  function sil(t: Talep) {
    const onceki = liste;
    setListe((l) => l.filter((x) => x.id !== t.id));
    setHata(null);
    basla(async () => {
      try {
        await deleteTalep(t.id);
      } catch (e) {
        setListe(onceki);
        setHata(e instanceof Error ? e.message : "Silinemedi.");
      }
    });
  }

  const okunmamis = liste.filter((t) => !t.okundu).length;

  return (
    <>
      <p className="mt-2 text-[0.875rem] text-smoke">
        {liste.length} talep
        {okunmamis > 0 && <span className="text-brand"> · {okunmamis} okunmamış</span>}
      </p>

      {hata && (
        <p role="alert" className="mt-4 text-[0.8125rem] text-red-300">
          {hata}
        </p>
      )}

      <ul className={`mt-6 flex flex-col gap-3 ${bekliyor ? "opacity-70" : ""}`}>
        {liste.map((t) => (
          <li
            key={t.id}
            className={`rounded-2xl border bg-carbon/60 p-5 ${
              t.okundu ? "border-ash/60" : "border-l-2 border-ash/60 border-l-brand"
            }`}
          >
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-display text-[1rem] font-semibold text-paper">{t.ad}</span>
              {t.kurum && <span className="text-[0.875rem] text-mist">{t.kurum}</span>}
              <span className="telemetry ml-auto text-steel">{tarih(t.createdAt)}</span>
            </div>

            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[0.875rem]">
              <a
                href={`mailto:${t.eposta}`}
                className="text-brand transition-colors hover:text-brand-bright
                           outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {t.eposta}
              </a>
              {t.telefon && (
                <a
                  href={`tel:${t.telefon.replace(/\s/g, "")}`}
                  className="text-mist transition-colors hover:text-brand
                             outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {t.telefon}
                </a>
              )}
            </div>

            {t.mesaj && (
              <p className="mt-3 whitespace-pre-wrap text-[0.875rem] leading-relaxed text-smoke">
                {t.mesaj}
              </p>
            )}

            <div className="mt-4 flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={t.okundu}
                  onChange={() => okunduDegistir(t)}
                  disabled={bekliyor}
                  className="h-4 w-4 accent-[#ffcd00]"
                />
                <span className="text-[0.8125rem] text-smoke">Okundu</span>
              </label>

              <button
                type="button"
                onClick={() => sil(t)}
                disabled={bekliyor}
                className="ml-auto text-[0.8125rem] text-steel transition-colors hover:text-red-300
                           outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                Sil
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

/* Panelde okunacak bicim: gun.ay.yil saat:dakika */
function tarih(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
