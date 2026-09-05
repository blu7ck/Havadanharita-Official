"use client";

import { useMemo, useRef } from "react";
import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLOBE_RADIUS, latLonToVec3, surfaceNormal } from "@/lib/geo";
import { useServiceCatalog } from "@/components/services/ServiceCatalog";
import { useCityCatalog } from "@/components/map/CityCatalog";
import { useStore } from "@/lib/store";
import { viewport, range, smoothstep } from "@/lib/viewport-state";

/**
 * Haritadaki saha isaretleri.
 *
 * Her isaret, o sahada kullanilan yontemin sembolunu tasiyor (LiDAR,
 * batimetri, halihazir harita...). Ayni noktaya birden fazla is dusuyorsa
 * ilk isin yontemi gosteriliyor. Boylece harita bir nokta dagilimi degil,
 * hangi yontemin nerede calistigini soyleyen bir lejant haline geliyor -
 * sadece beyaz noktalar kullanildiginda isaretler anlamsiz kaliyordu.
 *
 * Isaretler DOM'da (drei Html): SVG sembol kucuk boyutta 3B geometriden
 * cok daha okunur, ayrica klavyeyle gezilebiliyor, ekran okuyucu goruyor
 * ve LiDAR imleci onlari hedef olarak tarayabiliyor.
 *
 * <Html center> kutunun MERKEZINI koordinata oturttugu icin sembol ile
 * sehir adi yan yana durdugunda sembol gercek noktadan kayiyor. Bu yuzden
 * sembol kendi basina ortalaniyor, sehir adi mutlak konumla disari tasiyor.
 *
 * Admin panel bu isaretleri yonetecek: hangi sahanin haritada gorunecegi
 * ve hangi hizmete bagli oldugu oradan secilecek.
 */

type PinRefs = {
  group: THREE.Group | null;
  label: HTMLDivElement | null;
};

export function CityPins() {
  const services = useServiceCatalog();
  const cities = useCityCatalog();
  const activeCity = useStore((s) => s.activeCity);
  const setActiveCity = useStore((s) => s.setActiveCity);
  const camera = useThree((s) => s.camera);

  const refs = useRef<Record<string, PinRefs>>({});
  const camDir = useMemo(() => new THREE.Vector3(), []);

  const pins = useMemo(
    () =>
      cities.map((c) => ({
        city: c,
        service: services.find((s) => s.slug === c.projects[0]?.serviceSlug),
        position: latLonToVec3(c.lat, c.lon, GLOBE_RADIUS + 0.2),
        normal: surfaceNormal(c.lat, c.lon),
      })),
    [services, cities]
  );

  useFrame(() => {
    const p = viewport.scrollEased;
    /* Dik cekimde aciliyor; kapanis sahnesinde tamamen cekiliyorlar ki
       ofis isaretleriyle ve metinle cakismasinlar. */
    const open = smoothstep(range(p, 0.5, 0.64));
    const close = 1 - smoothstep(range(p, 0.74, 0.84));
    const visible = open * close;

    camera.getWorldDirection(camDir);

    for (const { city, normal } of pins) {
      const r = refs.current[city.id];
      if (!r) continue;

      /* Kurenin arka yuzunde kalanlar gizlenir - aksi halde DOM etiketleri
         dunyanin obur tarafindan gorunurdu. */
      const facing = THREE.MathUtils.clamp(-normal.dot(camDir), 0, 1);
      const faceFade = smoothstep(THREE.MathUtils.clamp((facing - 0.12) / 0.3, 0, 1));
      const alpha = visible * faceFade;

      if (r.group) r.group.visible = alpha > 0.004;
      if (r.label) {
        r.label.style.opacity = String(alpha);
        r.label.style.pointerEvents = alpha > 0.35 ? "auto" : "none";
      }
    }
  });

  const setRef = (id: string, patch: Partial<PinRefs>) => {
    refs.current[id] = { ...(refs.current[id] ?? ({} as PinRefs)), ...patch };
  };

  return (
    <group>
      {pins.map(({ city, service, position }) => {
        const isActive = activeCity === city.id;
        return (
          <group key={city.id} position={position} visible={false} ref={(g) => setRef(city.id, { group: g })}>
            <Html center zIndexRange={[40, 30]} style={{ pointerEvents: "none" }}>
              <div
                ref={(el) => setRef(city.id, { label: el })}
                style={{ opacity: 0 }}
                className="transition-opacity duration-200"
              >
                <button
                  type="button"
                  data-lidar-target
                  onClick={() => setActiveCity(isActive ? null : city.id)}
                  aria-pressed={isActive}
                  aria-label={`${city.name}${service ? ` — ${service.title}` : ""}`}
                  className={`relative grid h-7 w-7 place-items-center rounded-md border backdrop-blur-sm
                    transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-brand
                    ${
                      isActive
                        ? "border-brand bg-brand text-void"
                        : "border-frost/20 bg-black/70 text-frost hover:border-frost/55 hover:bg-black/90"
                    }`}
                >
                  {/* Yontem sembolu - kutunun merkezi gercek koordinat */}
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                    <path
                      d={service?.icon ?? "M12 8v8 M8 12h8"}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  {/* Sehir adi disari tasiyor, isaretin konumunu etkilemiyor */}
                  <span
                    className={`absolute left-[calc(100%+0.375rem)] whitespace-nowrap rounded
                      px-1.5 py-0.5 text-[0.6875rem] font-medium uppercase tracking-[0.1em]
                      ${isActive ? "bg-brand text-void" : "bg-black/70 text-frost"}`}
                  >
                    {city.name}
                  </span>
                </button>
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}
