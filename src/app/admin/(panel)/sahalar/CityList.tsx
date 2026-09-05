"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import type { CitySummary } from "@/lib/content/admin-cities";
import { reorderCities, setCityPublished } from "./actions";

export function CityList({ cities }: { cities: CitySummary[] }) {
  const [order, setOrder] = useState(cities);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= order.length) return;

    const previous = order;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
    setError(null);

    startTransition(async () => {
      try {
        await reorderCities(next.map((c) => c.id));
      } catch (e) {
        setOrder(previous);
        setError(e instanceof Error ? e.message : "Sıralama kaydedilemedi.");
      }
    });
  }

  function togglePublish(city: CitySummary) {
    const previous = order;
    setOrder((list) =>
      list.map((c) => (c.id === city.id ? { ...c, published: !c.published } : c))
    );
    setError(null);

    startTransition(async () => {
      try {
        await setCityPublished(city.id, !city.published);
      } catch (e) {
        setOrder(previous);
        setError(e instanceof Error ? e.message : "Görünürlük değiştirilemedi.");
      }
    });
  }

  return (
    <>
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-[0.8125rem] text-red-300"
        >
          {error}
        </p>
      )}

      <ul
        className={`overflow-hidden rounded-2xl border border-ash/70 transition-opacity ${
          pending ? "opacity-70" : ""
        }`}
      >
        {order.map((c, i) => (
          <li
            key={c.id}
            className="flex items-center gap-4 border-b border-ash/60 bg-carbon/60 px-4 py-3 last:border-b-0"
          >
            <div className="flex flex-col">
              <button
                type="button"
                aria-label={`${c.name} yukarı taşı`}
                disabled={i === 0 || pending}
                onClick={() => move(i, -1)}
                className="px-1 text-[0.5rem] text-steel transition-colors hover:text-brand
                           disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                ▲
              </button>
              <button
                type="button"
                aria-label={`${c.name} aşağı taşı`}
                disabled={i === order.length - 1 || pending}
                onClick={() => move(i, 1)}
                className="px-1 text-[0.5rem] text-steel transition-colors hover:text-brand
                           disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                ▼
              </button>
            </div>

            <div className="min-w-0 flex-1">
              <Link
                href={`/admin/sahalar/${c.id}`}
                className="font-display text-[0.9375rem] font-semibold text-paper transition-colors
                           hover:text-brand outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {c.name}
              </Link>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <span className="text-[0.75rem] text-steel">
                  {c.projectCount === 0 ? "iş yok" : `${c.projectCount} iş`}
                </span>
                {c.projectCount > 0 && (
                  <span className="text-[0.75rem] text-steel">
                    {c.mediaCount === 0
                      ? "görselsiz"
                      : `${c.mediaCount}/${c.projectCount} görselli`}
                  </span>
                )}
                <span className="text-[0.75rem] text-steel">#{c.slug}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => togglePublish(c)}
              disabled={pending}
              aria-pressed={c.published}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[0.6875rem] font-medium uppercase
                          tracking-[0.1em] transition-colors disabled:opacity-60
                          outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                            c.published
                              ? "border-brand/50 bg-brand/10 text-brand"
                              : "border-ash text-steel hover:text-mist"
                          }`}
            >
              {c.published ? "Haritada" : "Gizli"}
            </button>

            <Link
              href={`/admin/sahalar/${c.id}`}
              className="shrink-0 rounded-lg border border-ash px-3 py-1.5 text-[0.75rem] text-mist
                         transition-colors hover:border-brand/50 hover:text-paper
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Düzenle
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
