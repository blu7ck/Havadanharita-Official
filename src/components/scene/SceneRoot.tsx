"use client";

import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { CameraRig } from "./CameraRig";
import { Globe } from "./Globe";
import { Coastlines, Graticule } from "./WorldVector";
import { TurkeyLayer } from "./TurkeyLayer";
import { CityPins } from "./CityPins";
import { OfficeMarkers } from "./OfficeMarkers";
import { Stars } from "./Stars";
import { CloudDeck } from "./CloudDeck";
import { useStore } from "@/lib/store";

/**
 * Acilis sayfasinin 3B katmani. Uc sahne boyunca sabit durur; uzerindeki
 * metin katmanlarinin gorunurlugunu sahne ilerlemesi belirler.
 *
 * `logarithmicDepthBuffer`: sahnede hem 700 birimlik yildiz alani hem de
 * kure yuzeyindeki ince vektor cizgileri var; klasik derinlik tamponu bu
 * araligi tasiyamiyor ve z-fighting olusuyor.
 */
/* TAM EKRAN BULANIKLIK DENENDI VE GERI ALINDI.
   Saha karti acilirken haritayi bulaniklastirmak istendi. Iki yol da
   test edildi: sahne kapsayicisina `filter: blur()` ve tuvalin uzerine
   tam ekran `backdrop-filter: blur()`. Ikisi de tarayici isleyicisini
   kilitledi (sayfa 45 sn'den uzun cevapsiz kaldi, taze sekmede de
   tekrarlandi). Sebep muhtemelen su: canli bir WebGL tuvalinin uzerine
   tam ekran bir bulaniklik kondugunda tarayici hizli birlestirme yolunu
   birakip her karede tuvali okumak zorunda kaliyor.
   Kucuk alanlarda sorun yok - navbar, lejant ve pinler `backdrop-blur`
   kullanmaya devam ediyor. Karti one cikarmak icin tam ekran perde +
   buzlu kart yeterli oldu (bkz. landing/ServicesBeat CityDialog). */
export function SceneRoot() {
  const setSceneReady = useStore((s) => s.setSceneReady);

  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={[1, 2]}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          logarithmicDepthBuffer: true,
          alpha: false,
        }}
        camera={{ fov: 42, near: 0.5, far: 4000, position: [0, 0, 175] }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor(new THREE.Color("#070707"), 1);
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.0;
          scene.fog = null;
          setSceneReady(true);
        }}
      >
        <CameraRig />
        <Stars />

        {/* Geo katmanlari veriyi durum tabanli yukluyor (bkz. use-geo):
            Suspense'e gerek yok, her biri hazir olunca kendi basina beliriyor. */}
        <Globe />
        <Coastlines />
        <Graticule />
        <TurkeyLayer />
        <CityPins />
        <OfficeMarkers />

        <CloudDeck />
      </Canvas>
    </div>
  );
}
