"use client";

import { useMemo, useRef } from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLOBE_RADIUS, latLonToVec3 } from "@/lib/geo";
import { offices } from "@/data/company";
import { viewport, range, smoothstep } from "@/lib/viewport-state";

/**
 * Ofis isaretleri: Izmir merkez, Canakkale sube.
 *
 * Yalnizca kapanis sahnesinde gorunuyorlar - saha isaretleri (CityPins) o
 * anda cekiliyor, boylece iki isaret turu ust uste binmiyor.
 *
 * Renk soguk beyaz, sari degil: marka sarisi bu sahnede zaten navbardaki
 * ve "Teklif alin" butonundaki cagrilarda kullaniliyor. Ofis isaretleri de
 * sari oldugunda ekranda uc ayri sari odak olusuyor ve hangisinin eylem
 * cagrisi oldugu kayboluyordu.
 *
 * Yerlesim onemli: <Html center> kendisine verilen kutunun MERKEZINI
 * koordinata oturtur. Isaret ile etiket ayni akista yan yana durdugunda
 * kutunun merkezi ikisinin ortasina duser ve isaret gercek konumdan
 * yaridan fazla kutu genisligi kadar kayar - Canakkale isareti bu yuzden
 * bogazin batisina, adalarin uzerine dusuyordu. Cozum: kutu yalnizca
 * isaret kadar; etiket mutlak konumlandirilip disari tasiyor, boylece
 * kutunun merkezi = isaretin merkezi = gercek koordinat.
 */
export function OfficeMarkers() {
  const refs = useRef<Record<string, { group: THREE.Group | null; label: HTMLDivElement | null }>>({});

  const markers = useMemo(
    () =>
      offices.map((o) => ({
        office: o,
        position: latLonToVec3(o.lat, o.lon, GLOBE_RADIUS + 0.25),
      })),
    []
  );

  useFrame(() => {
    const p = viewport.scrollEased;
    // Sahalar cekildikten sonra aciliyorlar
    const alpha = smoothstep(range(p, 0.84, 0.93));

    for (const { office } of markers) {
      const r = refs.current[office.id];
      if (!r) continue;
      if (r.group) r.group.visible = alpha > 0.004;
      if (r.label) {
        r.label.style.opacity = String(alpha);
        r.label.style.pointerEvents = alpha > 0.35 ? "auto" : "none";
      }
    }
  });

  const setRef = (
    id: string,
    patch: Partial<{ group: THREE.Group | null; label: HTMLDivElement | null }>
  ) => {
    refs.current[id] = { ...(refs.current[id] ?? { group: null, label: null }), ...patch };
  };

  return (
    <group>
      {markers.map(({ office, position }) => (
        <group
          key={office.id}
          position={position}
          visible={false}
          ref={(g) => setRef(office.id, { group: g })}
        >
          <Html center zIndexRange={[40, 30]} style={{ pointerEvents: "none" }}>
            <div
              ref={(el) => setRef(office.id, { label: el })}
              style={{ opacity: 0 }}
              className="transition-opacity duration-200"
            >
              {/* Kutu yalnizca isaret kadar: merkezi tam koordinatta */}
              <div className="relative grid h-4 w-4 place-items-center">
                <span className="absolute inset-0 rounded-full border border-frost/45" />
                <span className="h-1.5 w-1.5 rotate-45 bg-frost" />

                {/* Etiket disari tasiyor, konumu etkilemiyor */}
                <span className="absolute left-6 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md
                                 border border-frost/20 bg-black/80 px-2.5 py-1 backdrop-blur-sm">
                  <span className="block text-[0.5625rem] font-medium uppercase tracking-[0.16em] text-frost/70">
                    {office.kind}
                  </span>
                  <span className="block text-[0.75rem] font-medium text-paper">{office.city}</span>
                </span>
              </div>
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}
