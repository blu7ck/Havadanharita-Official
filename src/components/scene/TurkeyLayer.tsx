"use client";

import { useMemo, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  GLOBE_RADIUS,
  geoToLineSegments,
  geoToSurfaceMesh,
  type GeoGeometry,
} from "@/lib/geo";
import { useGeoJson, type NeighbourFeature } from "@/lib/use-geo";
import { viewport, range, smoothstep } from "@/lib/viewport-state";

/**
 * Turkiye sinirinin yakin plan katmani: dolgu, sinir cizgisi ve komsu
 * ulkelerin baglam cizgileri. Dik cekime inildikce aciliyor.
 *
 * Objeler dogrudan THREE nesneleri olarak kurulup <primitive> ile
 * ekleniyor - JSX intrinsic'lerine sonradan gelen geometry prop'u
 * guvenilir baglanmiyordu (bkz. WorldVector).
 */

function useStableMaterial<T>(factory: () => T) {
  const [obj] = useState(factory);
  return obj;
}

export function TurkeyLayer() {
  const turkey = useGeoJson<GeoGeometry>("/geo/turkey-50m.json");
  const neighbours = useGeoJson<NeighbourFeature[]>("/geo/neighbours-50m.json");

  const borderMaterial = useStableMaterial(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#ffcd00"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
  );
  const fillMaterial = useStableMaterial(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#ffcd00"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
  );
  const neighbourMaterial = useStableMaterial(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#8a7a3d"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
  );

  const objects = useMemo(() => {
    if (!turkey || !neighbours) return null;

    const border = new THREE.LineSegments(
      geoToLineSegments(turkey, GLOBE_RADIUS, 0.3),
      borderMaterial
    );
    border.frustumCulled = false;

    const fill = new THREE.Mesh(geoToSurfaceMesh(turkey, GLOBE_RADIUS, 0.16), fillMaterial);
    fill.frustumCulled = false;

    /* Komsularin tamami tek geometride birlestiriliyor - 11 ayri cizim
       cagrisi yerine bir tane. */
    const merged: number[] = [];
    for (const n of neighbours) {
      const g = geoToLineSegments(n.geometry, GLOBE_RADIUS, 0.2);
      const arr = g.getAttribute("position").array as Float32Array;
      for (let i = 0; i < arr.length; i++) merged.push(arr[i]);
      g.dispose();
    }
    const contextGeometry = new THREE.BufferGeometry();
    contextGeometry.setAttribute("position", new THREE.Float32BufferAttribute(merged, 3));
    const context = new THREE.LineSegments(contextGeometry, neighbourMaterial);
    context.frustumCulled = false;

    return { border, fill, context };
  }, [turkey, neighbours, borderMaterial, fillMaterial, neighbourMaterial]);

  useFrame(() => {
    const p = viewport.scrollEased;
    const open = smoothstep(range(p, 0.34, 0.62));
    /* Kapanista (Izmir-Canakkale yakin plani) dolgu ve komsu kiyilari
       gucleniyor: o olcekte kara ile denizin ayirt edilebilmesi gerekiyor. */
    const close = smoothstep(range(p, 0.8, 1.0));

    borderMaterial.opacity = open;
    fillMaterial.opacity = (0.07 + 0.06 * close) * open;
    neighbourMaterial.opacity = (0.22 + 0.38 * close) * open;
  });

  if (!objects) return null;

  return (
    <group>
      <primitive object={objects.context} />
      <primitive object={objects.fill} />
      <primitive object={objects.border} />
    </group>
  );
}
