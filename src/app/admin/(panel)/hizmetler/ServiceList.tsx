"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import type { ServiceSummary } from "@/lib/content/admin-services";
import { reorderServices, setPublished } from "./actions";

/**
 * Hizmet listesi.
 *
 * Siralama surukle-birak yerine yukari/asagi dugmeleriyle: klavyeyle
 * kullanilabiliyor, dokunmatikte kazara siralama bozulmuyor ve ek
 * bagimlilik gerektirmiyor. Sira once ekranda degisiyor, ardindan
 * sunucuya yaziliyor - bekleme hissi olmuyor, hata olursa geri aliniyor.
 */
export function ServiceList({ services }: { services: ServiceSummary[] }) {
  const [order, setOrder] = useState(services);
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
        await reorderServices(next.map((s) => s.id));
      } catch (e) {
        setOrder(previous);
        setError(e instanceof Error ? e.message : "Sıralama kaydedilemedi.");
      }
    });
  }

  function togglePublish(service: ServiceSummary) {
    const previous = order;
    setOrder((list) =>
      list.map((s) => (s.id === service.id ? { ...s, published: !s.published } : s))
    );
    setError(null);

    startTransition(async () => {
      try {
        await setPublished(service.id, !service.published);
      } catch (e) {
        setOrder(previous);
        setError(e instanceof Error ? e.message : "Yayın durumu değiştirilemedi.");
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
        {order.map((s, i) => (
          <li
            key={s.id}
            className="flex items-center gap-4 border-b border-ash/60 bg-carbon/60 px-4 py-3 last:border-b-0"
          >
            <div className="flex flex-col">
              <ReorderButton
                label={`${s.title} yukarı taşı`}
                disabled={i === 0 || pending}
                onClick={() => move(i, -1)}
              >
                ▲
              </ReorderButton>
              <ReorderButton
                label={`${s.title} aşağı taşı`}
                disabled={i === order.length - 1 || pending}
                onClick={() => move(i, 1)}
              >
                ▼
              </ReorderButton>
            </div>

            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded border border-frost/20 bg-black/60 text-frost"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4">
                <path
                  d={s.icon || "M12 8v8 M8 12h8"}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>

            <div className="min-w-0 flex-1">
              <Link
                href={`/admin/hizmetler/${s.id}`}
                className="font-display text-[0.9375rem] font-semibold text-paper transition-colors
                           hover:text-brand outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {s.title}
              </Link>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <span className="telemetry text-brand">{s.code}</span>
                <span className="text-[0.75rem] text-steel">/hizmetler/{s.slug}</span>
                {!s.hasMedia && (
                  <span className="text-[0.75rem] text-brand-deep">görsel eksik</span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => togglePublish(s)}
              disabled={pending}
              aria-pressed={s.published}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[0.6875rem] font-medium uppercase
                          tracking-[0.1em] transition-colors disabled:opacity-60
                          outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                            s.published
                              ? "border-brand/50 bg-brand/10 text-brand"
                              : "border-ash text-steel hover:text-mist"
                          }`}
            >
              {s.published ? "Yayında" : "Taslak"}
            </button>

            <Link
              href={`/admin/hizmetler/${s.id}`}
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

function ReorderButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="px-1 text-[0.5rem] leading-tight text-steel transition-colors hover:text-brand
                 disabled:cursor-not-allowed disabled:opacity-30
                 outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      {children}
    </button>
  );
}
