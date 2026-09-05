"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLOBE_RADIUS } from "@/lib/geo";
import { viewport } from "@/lib/viewport-state";
import { cloudDensity } from "@/lib/timeline";

/**
 * Dunyanin uzerindeki bulut ortusu.
 *
 * Katmanlar duz panel degil, kureyi saran kabuklar. Panel oldugunda
 * katmanin kenarlari kadraja giriyor ve uzay bosluğunda asili duran bir
 * bulut yamasi gibi gorunuyordu; kabugun kenari olmadigi icin bu sorun
 * kokunden kalkiyor.
 *
 * Doku yuklenmiyor: fBm gurultusu shader'da uretiliyor ve kurenin kendi
 * (equirectangular) UV'si ornekleniyor. Ag trafigi yok, her katman farkli
 * olcek ve hizda calisiyor.
 */

const VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uScale;
  uniform float uSeed;
  uniform vec3 uLow;
  uniform vec3 uHigh;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    /* Kurenin UV'si kutuplara dogru siksiyor; x'i enlemin kosinusuyle
       olceklemek bulutlarin kutuplarda ezilmesini onluyor. */
    float lat = (vUv.y - 0.5) * 3.14159;
    vec2 p = vec2(vUv.x * uScale * cos(lat * 0.85), vUv.y * uScale * 0.5);
    p += vec2(uTime * 0.004, 0.0);

    float n = fbm(p);
    n = smoothstep(0.52, 0.80, n);
    if (n < 0.01) discard;

    /* Kabugun kenarina bakarken ortu kalinlasiyor - gercek bir atmosfer
       katmani gibi. Tam tepeden bakarken en ince hali. */
    float facing = abs(dot(normalize(vNormalW), normalize(vViewDir)));
    float thickness = mix(1.2, 1.0, facing);

    float a = n * uOpacity * thickness;
    if (a < 0.004) discard;

    vec3 col = mix(uLow, uHigh, n);
    gl_FragColor = vec4(col, a);
  }
`;

type Deck = { altitude: number; scale: number; seed: number; weight: number };

/**
 * Katmanlar dunyaya yapisik: en ustteki bile yuzeyden 15 birim yukarida,
 * kamera ise inisin bulutlu bolumunde 40-60 birimde. Yani kamera hicbir
 * zaman ortunun icine girmiyor, ona hep yukaridan bakiyor.
 *
 * Bu bilincli: katmanlar kamera yoluna yayildiginda ortu kadraji kaplayip
 * uzayda asili duran seritlere donusuyordu. Bulut, dunyanin uzerinde
 * duran bir ortu olarak okunmali - kameranin icinden gectigi bir perde
 * olarak degil.
 */
const DECKS: Deck[] = [
  { altitude: 7, scale: 62.0, seed: 11.0, weight: 0.5 },
  { altitude: 11, scale: 78.0, seed: 37.0, weight: 0.4 },
  { altitude: 15, scale: 95.0, seed: 71.0, weight: 0.28 },
];

export function CloudDeck() {
  const groupRef = useRef<THREE.Group>(null);
  const materials = useRef<(THREE.ShaderMaterial | null)[]>([]);

  const uniforms = useMemo(
    () =>
      DECKS.map((d) => ({
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uScale: { value: d.scale },
        uSeed: { value: d.seed },
        uLow: { value: new THREE.Color("#3f464d") },
        uHigh: { value: new THREE.Color("#ccd4dc") },
      })),
    []
  );

  useFrame((state) => {
    const p = viewport.scrollEased;
    const density = cloudDensity(p);
    const t = state.clock.elapsedTime;
    let anyVisible = false;
    for (let i = 0; i < materials.current.length; i++) {
      const m = materials.current[i];
      if (!m) continue;
      const opacity = density * DECKS[i].weight;

      m.uniforms.uTime.value = t;
      m.uniforms.uOpacity.value = opacity;
      if (opacity > 0.002) anyVisible = true;
    }
    if (groupRef.current) groupRef.current.visible = anyVisible;
  });

  return (
    <group ref={groupRef} visible={false}>
      {DECKS.map((d, i) => (
        <mesh key={d.altitude}>
          <sphereGeometry args={[GLOBE_RADIUS + d.altitude, 72, 48]} />
          <shaderMaterial
            ref={(m) => {
              materials.current[i] = m;
            }}
            vertexShader={VERT}
            fragmentShader={FRAG}
            uniforms={uniforms[i]}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}
