"use client";

import Link from "next/link";
import Image from "next/image";
import { BeatLayer } from "./BeatLayer";
import { BEATS } from "@/lib/timeline";
import { useServiceCatalog } from "@/components/services/ServiceCatalog";
import { useCityCatalog } from "@/components/map/CityCatalog";
import { useStore } from "@/lib/store";
import type { Service } from "@/data/service-types";
import type { City, Project } from "@/data/city-types";

/**
 * Dik cekim asamasi.
 *
 * Yerlesim kurali: ekranin sol ve sag kenarlari HUD'a ait (solda irtifa
 * seridi, sagda ziyaretci koordinati). Bu yuzden icerik dikey kenarlardan
 * uzak duruyor - hizmet katalogu alt banda, secili sehir paneli sag alta
 * yerlesti. Ortasi bilincli olarak bos: 3B harita ve sehir pinleri orada.
 *
 * Alt bant bir LEJANT olarak kuruluyor. Onceki halinde haritadaki isaret
 * sembol tasiyorken serit uc harfli kod (LDR, TLS...) gosteriyordu; goz
 * haritada gordugu seyin karsiligini altta bulamiyordu. Simdi serit
 * pinlerle ayni sembolu kullaniyor - "haritadaki su isaret su yontem"
 * baglantisi ancak boyle kuruluyor.
 *
 * Dizilim de tek satirlik akis yerine hizali kolonlara alindi: 10 oge
 * kesintisiz dizildiginde serit bir kayan yazi gibi okunuyor, satir
 * genisligin ucte ikisinde bitip kutunun sag altini bos birakiyordu.
 */
export function ServicesBeat() {
  const services = useServiceCatalog();
  const cities = useCityCatalog();
  const activeCity = useStore((s) => s.activeCity);
  const setActiveCity = useStore((s) => s.setActiveCity);
  const city = activeCity ? (cities.find((c) => c.id === activeCity) ?? null) : null;
  const totalProjects = cities.reduce((n, c) => n + c.projects.length, 0);

  return (
    <BeatLayer beat={BEATS.map}>
      <div className="flex h-svh w-full flex-col justify-between px-6 py-20 md:px-28 md:py-16">
        {/* Ust: baslik ve haritayi kullanma ipucu.
            Ipucu buraya tasindi - alt banttaki "Yontemler" basliginin
            yaninda dururken iki alakasiz mesaj tek satirda cakisiyordu. */}
        <div className="max-w-md">
          <span className="tech-label mb-3 block">Hizmetlerimiz</span>
          <h2 className="text-balance font-display text-[clamp(1.375rem,2.4vw,1.875rem)] font-bold leading-[1.12] text-paper">
            Her arazi tipine ve her doğruluk beklentisine karşılık gelen bir yöntem.
          </h2>
          {!city && (
            <p className="mt-3 text-[0.8125rem] leading-relaxed text-smoke">
              <span className="text-brand">{cities.length} şehirde</span> tamamlanan{" "}
              <span className="text-brand">{totalProjects} iş</span> için haritadan bir işaret seçin.
            </p>
          )}
        </div>

        {/* Alt: secili sehir paneli ve yontem lejanti */}
        <div className="flex flex-col gap-4">
          {city && (
            <div className="ml-auto w-full max-w-[22rem]">
              <div className="rounded-xl border border-brand/40 bg-black/80 p-4 backdrop-blur-md">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="tech-label block">Saha</span>
                    <h3 className="mt-0.5 font-display text-lg font-bold leading-tight text-paper">
                      {city.name}
                    </h3>
                    <span className="telemetry mt-1 block text-steel">
                      {city.lat.toFixed(2)}° K · {city.lon.toFixed(2)}° D
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveCity(null)}
                    aria-label="Paneli kapat"
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-ash text-smoke
                               transition-colors hover:border-brand/60 hover:text-brand
                               outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <span aria-hidden="true" className="text-xs">✕</span>
                  </button>
                </div>

                <ul className="mt-3.5 flex flex-col gap-3">
                  {city.projects.map((p) => (
                    <ProjectEntry
                      key={p.id}
                      project={p}
                      code={services.find((x) => x.slug === p.serviceSlug)?.code}
                    />
                  ))}
                </ul>

                <Link
                  href={`/projeler?sehir=${city.slug}`}
                  data-lidar-target
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border
                             border-brand/40 px-4 py-2 font-display text-[0.6875rem] font-bold uppercase
                             tracking-[0.14em] text-brand transition-colors hover:bg-brand hover:text-void
                             outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  İncele
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          )}

          <ServiceLegend services={services} />
        </div>
      </div>
    </BeatLayer>
  );
}

/**
 * Karttaki tek is kaydi.
 *
 * Medya OPSIYONEL: dosyasi olmayan is icin cerceve cizilmiyor. Kucuk bir
 * kartta bos yer tutucu, eksiklik gibi gorunuyor - hizmet sayfasindaki
 * mantik burada tersine isliyor.
 */
function ProjectEntry({ project, code }: { project: Project; code?: string }) {
  const media = project.media;

  return (
    <li className="border-l border-brand/40 pl-3">
      <div className="flex items-baseline gap-2">
        <span className="telemetry text-brand">{code ?? "—"}</span>
        {project.year !== null && <span className="telemetry text-steel">{project.year}</span>}
        {project.area && <span className="telemetry ml-auto text-smoke">{project.area}</span>}
      </div>

      <p className="mt-1 text-[0.8125rem] leading-snug text-mist">{project.title}</p>

      {project.client && (
        <p className="mt-0.5 text-[0.75rem] leading-snug text-steel">{project.client}</p>
      )}

      {media && (
        <div className="relative mt-2 aspect-video w-full overflow-hidden rounded-lg border border-ash/60 bg-black/60">
          {media.kind === "video" ? (
            <video
              src={media.src}
              poster={media.poster}
              muted
              loop
              autoPlay
              playsInline
              preload="metadata"
              aria-label={media.alt}
              className="h-full w-full object-cover"
            />
          ) : (
            <Image
              src={media.src}
              alt={media.alt}
              fill
              sizes="22rem"
              className="object-cover"
            />
          )}
        </div>
      )}
    </li>
  );
}

/**
 * Harita lejanti. Semboller CityPins ile ayni kaynaktan (service.icon)
 * geliyor; biri degistiginde otekini elle guncellemek gerekmiyor.
 */
function ServiceLegend({ services }: { services: Service[] }) {
  return (
    <div className="rounded-xl border border-ash/60 bg-black/70 px-4 py-3 backdrop-blur-md">
      <div className="mb-2.5 flex items-baseline gap-3 border-b border-ash/50 pb-2.5">
        <span className="tech-label whitespace-nowrap">Yöntemler</span>
        <span className="hidden text-[0.75rem] text-steel sm:inline">
          Haritadaki işaretler bu yöntemleri gösterir
        </span>
        <Link
          href="/hizmetler"
          data-lidar-target
          className="ml-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[0.75rem] font-medium
                     text-brand transition-colors hover:text-brand-bright
                     outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          Tüm hizmetler
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      {/* 10 oge tam olarak iki satira oturuyor; kolonlar hizali oldugu icin
          goz tek bir ogeye kilitlenebiliyor. */}
      <ul className="grid grid-cols-2 gap-x-1 gap-y-0.5 sm:grid-cols-3 lg:grid-cols-5">
        {services.map((s) => (
          <li key={s.slug}>
            <Link
              href={`/hizmetler/${s.slug}`}
              data-lidar-target
              className="group flex h-full items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors
                         hover:bg-graphite outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {/* Sembol haritadaki pinin birebir kopyasi: ayni kutu, ayni
                  cerceve, ayni renk. Lejant ancak boyle "ayni sey" olarak
                  okunuyor. */}
              <span
                aria-hidden="true"
                className="grid h-6 w-6 shrink-0 place-items-center rounded border border-frost/20 bg-black/60
                           text-frost transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-void"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5">
                  <path
                    d={s.icon}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-[0.75rem] leading-tight text-mist transition-colors group-hover:text-paper">
                {s.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
