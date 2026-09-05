"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { ProjectWithCity } from "@/lib/content/projects";
import type { Service } from "@/data/service-types";

/**
 * Proje listesi ve filtreleri.
 *
 * Filtreleme sunucuda degil TARAYICIDA yapiliyor: kayit sayisi bir sayfaya
 * sigacak kadar az, tamami zaten yuklu ve sunucuya gitmeden filtrelemek
 * aninda cevap veriyor. Sunucu tarafi filtre olsaydi sayfa dinamiklesir,
 * statik uretim ve hiz giderdi.
 *
 * DIKKAT - adres cubugu `useSearchParams` ile OKUNMUYOR, bilincli:
 * statik bir sayfada o kanca butun alt agaci istemci tarafina atiyor ve
 * uretilen HTML'de tek bir proje karti kalmiyor. Tarayici botu bos bir
 * sayfa goruyor, detay sayfalarina ic baglanti kalmiyor. Bunun yerine
 * filtre baslangicta bos: sunucu tum kartlari basiyor, adresteki filtre
 * (?sehir=, ?yontem=, ?yil=) baglandiktan sonra uygulaniyor.
 */
export function ProjectExplorer({
  projects,
  services,
  cities,
  years,
}: {
  projects: ProjectWithCity[];
  services: Service[];
  cities: { slug: string; name: string }[];
  years: number[];
}) {
  const [method, setMethod] = useState("");
  const [city, setCity] = useState("");
  const [year, setYear] = useState("");

  /* Adresteki filtre baglandiktan sonra uygulaniyor - sunucu render'i
     filtresiz kalsin ki tum kartlar HTML'e girsin. */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setMethod(params.get("yontem") ?? "");
    setCity(params.get("sehir") ?? "");
    setYear(params.get("yil") ?? "");
  }, []);

  const visible = useMemo(
    () =>
      projects.filter(
        (p) =>
          (!method || p.serviceSlug === method) &&
          (!city || p.city.slug === city) &&
          (!year || String(p.year) === year)
      ),
    [projects, method, city, year]
  );

  const hasFilter = Boolean(method || city || year);

  return (
    <>
      <div className="mt-10 flex flex-wrap items-center gap-3 border-y border-ash/60 py-4">
        <Select label="Yöntem" value={method} onChange={setMethod} allLabel="Tüm yöntemler">
          {services.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.title}
            </option>
          ))}
        </Select>

        <Select label="Şehir" value={city} onChange={setCity} allLabel="Tüm şehirler">
          {cities.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Select>

        <Select label="Yıl" value={year} onChange={setYear} allLabel="Tüm yıllar">
          {years.map((y) => (
            <option key={y} value={String(y)}>
              {y}
            </option>
          ))}
        </Select>

        <span className="ml-auto text-[0.8125rem] text-smoke">
          {visible.length} iş
          {hasFilter && (
            <button
              type="button"
              onClick={() => {
                setMethod("");
                setCity("");
                setYear("");
              }}
              className="ml-3 text-brand transition-colors hover:text-brand-bright
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              filtreyi temizle
            </button>
          )}
        </span>
      </div>

      {visible.length === 0 ? (
        <p className="mt-12 text-center text-[0.9375rem] text-smoke">
          Bu filtrelere uyan iş yok. Filtreyi genişletmeyi deneyin.
        </p>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              service={services.find((s) => s.slug === p.serviceSlug)}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function Select({
  label,
  value,
  onChange,
  allLabel,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  allLabel: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-center gap-2">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        data-lidar-target
        className={`rounded-lg border bg-carbon/60 px-3 py-2 text-[0.8125rem] outline-none
                    transition-colors focus-visible:ring-2 focus-visible:ring-brand ${
                      value ? "border-brand/50 text-brand" : "border-ash/70 text-mist"
                    }`}
      >
        <option value="">{allLabel}</option>
        {children}
      </select>
    </label>
  );
}

function ProjectCard({ project: p, service }: { project: ProjectWithCity; service?: Service }) {
  /* Boolean() ile bakiliyor, `.length` ile degil: alan veritabaninda null
     olabiliyor ve eski bir onbellek girisinde hic bulunmayabiliyor.
     Adresi olmayan is kart olarak duruyor, sadece tiklanmiyor. */
  const hasPage = Boolean(p.slug);

  const body = (
    <>
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-ash/60 bg-carbon">
        {p.media ? (
          p.media.kind === "video" ? (
            <video
              src={p.media.src}
              poster={p.media.poster}
              muted
              loop
              autoPlay
              playsInline
              preload="metadata"
              aria-label={p.media.alt}
              className="h-full w-full object-cover"
            />
          ) : (
            <Image
              src={p.media.src}
              alt={p.media.alt}
              fill
              sizes="(min-width: 1024px) 22rem, (min-width: 640px) 45vw, 90vw"
              className="object-cover"
            />
          )
        ) : (
          /* Gorseli olmayan is bos kutu birakmiyor: yontem sembolu
             cizilerek kart yine de bir sey anlatiyor. */
          <div className="grid h-full place-items-center">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-10 w-10 text-ash">
              <path
                d={service?.icon ?? "M12 8v8 M8 12h8"}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}

        {p.cartaxShare && (
          <span
            className="absolute left-2.5 top-2.5 rounded-full border border-brand/50 bg-black/80 px-2.5 py-1
                       text-[0.625rem] font-medium uppercase tracking-[0.1em] text-brand backdrop-blur-sm"
          >
            3B görüntüleyici
          </span>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="telemetry text-brand">{service?.code ?? "—"}</span>
        {p.year !== null && <span className="telemetry text-steel">{p.year}</span>}
        {p.area && <span className="telemetry ml-auto text-smoke">{p.area}</span>}
      </div>

      <h2 className="mt-1.5 font-display text-[1rem] font-semibold leading-snug text-paper">
        {p.title}
      </h2>

      {p.summary && (
        <p className="mt-1.5 line-clamp-2 text-[0.8125rem] leading-relaxed text-smoke">{p.summary}</p>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-x-2 text-[0.75rem] text-steel">
        <span>{p.city.name}</span>
        {p.client && (
          <>
            <span aria-hidden="true">·</span>
            <span>{p.client}</span>
          </>
        )}
      </div>
    </>
  );

  return (
    <li>
      {hasPage ? (
        <Link
          href={`/projeler/${p.slug}`}
          data-lidar-target
          className="group block rounded-2xl p-1 transition-colors hover:bg-carbon/60
                     outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {body}
        </Link>
      ) : (
        <div className="rounded-2xl p-1">{body}</div>
      )}
    </li>
  );
}
