"use client";

import { useEffect, useState } from "react";
import type { GeoGeometry } from "@/lib/geo";

/**
 * GeoJSON yukleyici.
 *
 * Suspense (render sirasinda promise firlatma) yerine durum tabanli:
 * o yaklasim R3F Canvas icinde guvenilir cozulmuyordu - fetch 200
 * donmesine ragmen sinir bazen hic acilmiyor ve ayni Suspense agacindaki
 * her sey (kure dahil) gorunmez kaliyordu. Burada veri gelene kadar
 * bilesen null donuyor, geldiginde bir kez render ediliyor.
 *
 * Cache modul duzeyinde: ayni dosya iki bilesende kullanilsa da bir kez
 * indiriliyor ve sonraki kullanimlarda ilk kareden itibaren hazir.
 */
const cache = new Map<string, unknown>();
const inflight = new Map<string, Promise<unknown>>();

export function useGeoJson<T>(url: string): T | null {
  const [data, setData] = useState<T | null>(() => (cache.get(url) as T | undefined) ?? null);

  useEffect(() => {
    if (cache.has(url)) {
      setData(cache.get(url) as T);
      return;
    }

    let alive = true;
    let promise = inflight.get(url);
    if (!promise) {
      promise = fetch(url)
        .then((r) => {
          if (!r.ok) throw new Error(`Geo verisi yuklenemedi: ${url} (${r.status})`);
          return r.json();
        })
        .then((json) => {
          cache.set(url, json);
          inflight.delete(url);
          return json;
        });
      inflight.set(url, promise);
    }

    promise
      .then((json) => {
        if (alive) setData(json as T);
      })
      .catch((err) => {
        inflight.delete(url);
        console.error(err);
      });

    return () => {
      alive = false;
    };
  }, [url]);

  return data;
}

export type NeighbourFeature = { id: string; name: string | null; geometry: GeoGeometry };
