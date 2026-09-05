import { create } from "zustand";

export type SceneId = "atmosphere" | "descent" | "map";

/** Cihaz gucune gore sahne yogunlugu; dusuk kademede partikul/bulut sayisi azalir. */
export type Quality = "high" | "medium" | "low";

type State = {
  scene: SceneId;
  setScene: (s: SceneId) => void;

  /** Haritada secili sehir (kart panelini acar) */
  activeCity: string | null;
  setActiveCity: (c: string | null) => void;

  quality: Quality;
  setQuality: (q: Quality) => void;

  /** 3B sahne ilk karesini bastigi an - acilis perdesi bunu bekler */
  sceneReady: boolean;
  setSceneReady: (v: boolean) => void;

  /** Hareket azaltma tercihi veya dusuk guclu cihaz: sinematik yerine sade akis */
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
};

export const useStore = create<State>((set) => ({
  scene: "atmosphere",
  setScene: (scene) => set((s) => (s.scene === scene ? s : { scene })),

  activeCity: null,
  setActiveCity: (activeCity) => set({ activeCity }),

  quality: "high",
  setQuality: (quality) => set({ quality }),

  sceneReady: false,
  setSceneReady: (sceneReady) => set({ sceneReady }),

  reducedMotion: false,
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
}));
