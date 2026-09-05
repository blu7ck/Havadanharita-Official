"use client";

import { useMemo, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  GLOBE_RADIUS,
  geoToLineSegments,
  geoToSurfaceMesh,
  latLonToVec3,
  type GeoGeometry,
} from "@/lib/geo";
import { useGeoJson } from "@/lib/use-geo";
import { viewport, range, smoothstep } from "@/lib/viewport-state";

/**
 * Dunya kiyi cizgileri, kara dolgusu ve harita gridi - saf vektor.
 *
 * Uydu dokusu yerine cizgi kullanilmasi bilincli: sahnenin koyu paletini
 * bozacak bir goruntu girmiyor ve bir haritalama firmasinin kendi dilini
 * (vektor veri) konusuyor. Kara dolgusu notr gri; kiyi cizgisi marka
 * sarisi kaliyor.
 *
 * Objeler JSX intrinsic'leri (<lineSegments geometry=...>) yerine
 * dogrudan THREE nesneleri olarak kurulup <primitive> ile ekleniyor:
 * veri sonradan geldiginde intrinsic'e verilen geometry prop'u guvenilir
 * bir sekilde baglanmiyordu - bilesen render ediliyor, geometri dolu
 * oluyor ama ekranda hicbir sey cizilmiyordu.
 */

/**
 * Materyaller bilesen omru boyunca sabit kalir ve dispose EDILMEZ.
 * StrictMode mount -> cleanup -> mount dongusunde dispose cagrilinca
 * ikinci mount zaten serbest birakilmis bir materyali kullaniyor ve
 * sayfa kilitleniyordu. Bunlar sayfa omru boyunca yasayan birkac
 * materyal; sizinti riski yok.
 */
function useStableMaterial<T>(factory: () => T) {
  const [obj] = useState(factory);
  return obj;
}

export function Coastlines() {
  const geometry = useGeoJson<GeoGeometry>("/geo/land-110m.json");

  const lineMaterial = useStableMaterial(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#c69e00"),
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
  );
  const fillMaterial = useStableMaterial(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#161a1e"),
        transparent: true,
        opacity: 1,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
  );

  const objects = useMemo(() => {
    if (!geometry) return null;

    const fill = new THREE.Mesh(geoToSurfaceMesh(geometry, GLOBE_RADIUS, 0.06), fillMaterial);
    fill.frustumCulled = false;
    fill.renderOrder = -1;

    const lines = new THREE.LineSegments(
      geoToLineSegments(geometry, GLOBE_RADIUS, 0.12),
      lineMaterial
    );
    lines.frustumCulled = false;

    return { fill, lines };
  }, [geometry, fillMaterial, lineMaterial]);

  useFrame(() => {
    const p = viewport.scrollEased;
    /* Yuksekteyken tum dunya gorunur; Turkiye'ye inildikce arka plandaki
       kitalar geri cekilir ki odak dagilmasin. Dolgu daha yavas cekiliyor:
       yakin planda kara/deniz ayrimi kalmali. */
    lineMaterial.opacity = 0.42 * (1 - 0.72 * smoothstep(range(p, 0.4, 0.7)));
    fillMaterial.opacity = 1 - 0.35 * smoothstep(range(p, 0.4, 0.7));
  });

  if (!objects) return null;

  return (
    <group>
      <primitive object={objects.fill} />
      <primitive object={objects.lines} />
    </group>
  );
}

/** Meridyen ve paralel agi - haritanin olcu hissi. */
export function Graticule({ step = 15 }: { step?: number }) {
  const material = useStableMaterial(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#ffcd00"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
  );

  const lines = useMemo(() => {
    const positions: number[] = [];
    const r = GLOBE_RADIUS + 0.08;
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();

    for (let lat = -75; lat <= 75; lat += step) {
      for (let lon = -180; lon < 180; lon += 4) {
        latLonToVec3(lat, lon, r, a);
        latLonToVec3(lat, lon + 4, r, b);
        positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
    for (let lon = -180; lon < 180; lon += step) {
      for (let lat = -88; lat < 88; lat += 4) {
        latLonToVec3(lat, lon, r, a);
        latLonToVec3(lat + 4, lon, r, b);
        positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    const obj = new THREE.LineSegments(g, material);
    obj.frustumCulled = false;
    return obj;
  }, [step, material]);

  useFrame(() => {
    // Grid dik cekimde one cikar, atmosfer kenarinda gorunmez.
    material.opacity = 0.1 * smoothstep(range(viewport.scrollEased, 0.24, 0.56));
  });

  return <primitive object={lines} />;
}
