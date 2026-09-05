"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLOBE_RADIUS } from "@/lib/geo";
import { viewport } from "@/lib/viewport-state";
import { starOpacity } from "@/lib/timeline";

/**
 * Dunya govdesi ve atmosferi.
 *
 * Renk karari: dunya kendi dogal renginde - soguk, neredeyse siyah bir
 * govde ve kenarinda ince mavi bir atmosfer halkasi. Marka sarisi sahneyi
 * boyamiyor; yalnizca uzerine cizilen harita vektorlerinde, sehir
 * pinlerinde ve arayuzde yasiyor.
 *
 * Onceki kurgu her seyi sari-turuncuya boyuyordu: safak bandi, kenar
 * parlamasi ve atmosfer ayni sicak tondaydi. Sonuc kasvetliydi ve sari
 * bir vurgu olmaktan cikip zemin rengine donusmustu. Soguk dunya /
 * sicak marka ayrimi ikisini de kurtariyor.
 */

const GLOBE_VERT = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const GLOBE_FRAG = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uBase;
  uniform vec3 uLit;
  uniform vec3 uRim;
  varying vec3 vNormalW;
  varying vec3 vViewDir;

  void main() {
    vec3 n = normalize(vNormalW);
    float sun = dot(n, normalize(uSun));

    // Gunduz tarafi acilir, gece tarafi neredeyse siyah kalir.
    // Gecis genis tutuldu: sert bir terminator bandi yok, yumusak bir kavis var.
    float day = smoothstep(-0.35, 0.75, sun);
    vec3 col = mix(uBase, uLit, day);

    // Yuzeyin isik alan kenarinda cok ince, soguk bir sacilma.
    float rim = 1.0 - max(dot(n, normalize(vViewDir)), 0.0);
    col += uRim * pow(rim, 6.0) * 0.30 * smoothstep(-0.25, 0.45, sun);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const ATMO_FRAG = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uGlow;
  uniform vec3 uDeep;
  uniform float uOpacity;
  varying vec3 vNormalW;
  varying vec3 vViewDir;

  void main() {
    vec3 n = normalize(vNormalW);
    float rim = 1.0 - max(dot(n, normalize(vViewDir)), 0.0);

    // Iki katmanli halka: disa dogru acik mavi, ice dogru koyulasip
    // seffaflasiyor. Kenarlarin seffaflasmasi halkanin dunyaya yapismasini,
    // uzayla arasinda sert bir cizgi olusmamasini sagliyor.
    float shell = pow(rim, 7.0);
    float inner = pow(rim, 2.5);
    vec3 col = mix(uDeep, uGlow, shell);

    // Yalnizca gunes goren kenarda; karanlik tarafta tamamen soner.
    float sun = smoothstep(-0.45, 0.30, dot(n, normalize(uSun)));
    float a = shell * sun * uOpacity * mix(0.35, 1.0, inner);

    if (a < 0.002) discard;
    gl_FragColor = vec4(col, a);
  }
`;

export function Globe() {
  const bodyRef = useRef<THREE.ShaderMaterial>(null);
  const atmoRef = useRef<THREE.ShaderMaterial>(null);
  const atmoMeshRef = useRef<THREE.Mesh>(null);

  /**
   * Gunes yonu Turkiye'nin kuzeyinden ve yuksekten geliyor: kadrajin
   * ustunde dunyanin isik alan kenari duruyor. Amac dramatik bir safak
   * cizgisi degil, dunyanin okunur bir hacim olarak durmasi.
   */
  const sun = useMemo(() => new THREE.Vector3(0.42, 0.8, -0.2).normalize(), []);

  const bodyUniforms = useMemo(
    () => ({
      uSun: { value: sun.clone() },
      uBase: { value: new THREE.Color("#070a0d") },
      uLit: { value: new THREE.Color("#18242e") },
      uRim: { value: new THREE.Color("#4d8fc4") },
    }),
    [sun]
  );

  const atmoUniforms = useMemo(
    () => ({
      uSun: { value: sun.clone() },
      uGlow: { value: new THREE.Color("#6cb8f0") },
      uDeep: { value: new THREE.Color("#2a5f8f") },
      uOpacity: { value: 0 },
    }),
    [sun]
  );

  useFrame((_, dt) => {
    const p = viewport.scrollEased;
    // Inis boyunca cok hafif bir kayma - sahne tamamen sabit durmasin.
    const drift = new THREE.Vector3(0.42 + p * 0.06, 0.8 - p * 0.02, -0.2 + p * 0.05).normalize();
    bodyUniforms.uSun.value.copy(drift);
    atmoUniforms.uSun.value.copy(drift);

    /* Hale yalnizca yuksekteyken anlamli; dik cekime inildikce soner. */
    const target = 0.85 * starOpacity(p);
    atmoUniforms.uOpacity.value += (target - atmoUniforms.uOpacity.value) * Math.min(1, dt * 4);
    if (atmoMeshRef.current) {
      atmoMeshRef.current.visible = atmoUniforms.uOpacity.value > 0.004;
    }
    void bodyRef;
    void atmoRef;
  });

  return (
    <group>
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS, 96, 96]} />
        <shaderMaterial
          ref={bodyRef}
          vertexShader={GLOBE_VERT}
          fragmentShader={GLOBE_FRAG}
          uniforms={bodyUniforms}
        />
      </mesh>

      {/* Atmosfer kabugu - ice bakan yuz, toplayici karisim */}
      <mesh ref={atmoMeshRef} scale={1.028}>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
        <shaderMaterial
          ref={atmoRef}
          vertexShader={GLOBE_VERT}
          fragmentShader={ATMO_FRAG}
          uniforms={atmoUniforms}
          side={THREE.BackSide}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
