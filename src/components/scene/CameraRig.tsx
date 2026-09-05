"use client";

import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { latLonToVec3 } from "@/lib/geo";
import { sampleCamera } from "@/lib/timeline";
import { viewport, damp } from "@/lib/viewport-state";

/**
 * Kamerayi scroll ilerlemesine gore kure etrafinda konumlandirir.
 *
 * Yontem: kamerayi hedef koordinatin uzerine koy, merkeze baktir (bu tam
 * dik nadir cekimdir), sonra `pitch` kadar burnunu kaldir. pitch=0 dik
 * cekim, pitch=90 ufka bakis. Boylece "kamera basini asagi egiyor"
 * hareketi tek bir sayiyla ifade ediliyor.
 */

const UP = new THREE.Vector3(0, 1, 0);

export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;

  /* Imlec parallaksi yumusatilarak uygulanir - ham imlec degeri
     dogrudan kameraya baglanirsa goruntu titrer. */
  let parallaxX = 0;
  let parallaxY = 0;

  useFrame((_, dt) => {
    const k = sampleCamera(viewport.scrollEased);

    latLonToVec3(k.lat, k.lon, k.radius, camera.position);
    camera.up.copy(UP);
    camera.lookAt(0, 0, 0);
    camera.rotateX(THREE.MathUtils.degToRad(k.pitch));

    parallaxX = damp(parallaxX, viewport.pointerActive ? viewport.pointerNx : 0, 2.4, dt);
    parallaxY = damp(parallaxY, viewport.pointerActive ? viewport.pointerNy : 0, 2.4, dt);
    camera.rotateY(-parallaxX * 0.022);
    camera.rotateX(parallaxY * 0.014);

    if (Math.abs(camera.fov - k.fov) > 0.01) {
      camera.fov = k.fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
