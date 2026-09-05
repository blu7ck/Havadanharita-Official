"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLOBE_RADIUS } from "@/lib/geo";
import { viewport } from "@/lib/viewport-state";
import { starOpacity } from "@/lib/timeline";

/**
 * Atmosfer kenarindaki yildiz alani. Notr beyazdan sicak sariya kacan
 * bir dagilim - paletin disina cikmadan derinlik veriyor.
 */
export function Stars({ count = 900 }: { count?: number }) {
  const matRef = useRef<THREE.PointsMaterial>(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const warm = new THREE.Color("#ffcd00");
    const cool = new THREE.Color("#ffffff");
    const c = new THREE.Color();

    for (let i = 0; i < count; i++) {
      // Kure yuzeyinde duzgun dagilim
      const u = Math.random() * 2 - 1;
      const theta = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const r = GLOBE_RADIUS * (7 + Math.random() * 3);

      positions[i * 3] = s * Math.cos(theta) * r;
      positions[i * 3 + 1] = u * r;
      positions[i * 3 + 2] = s * Math.sin(theta) * r;

      c.copy(cool).lerp(warm, Math.random() * 0.55);
      const brightness = 0.35 + Math.random() * 0.65;
      colors[i * 3] = c.r * brightness;
      colors[i * 3 + 1] = c.g * brightness;
      colors[i * 3 + 2] = c.b * brightness;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return g;
  }, [count]);

  useFrame(() => {
    if (matRef.current) matRef.current.opacity = starOpacity(viewport.scrollEased);
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        ref={matRef}
        size={1.6}
        sizeAttenuation
        vertexColors
        transparent
        opacity={1}
        depthWrite={false}
      />
    </points>
  );
}
