/**
 * Her karede degisen degerler (scroll ilerlemesi, imlec konumu) burada
 * mutable bir singleton olarak tutulur. Bunlari React state'ine yazmak
 * saniyede 60 render tetikleyecegi icin R3F tarafinda useFrame ile
 * dogrudan bu nesneden okunuyorlar.
 */
export type ViewportState = {
  /** Sayfanin toplam scroll ilerlemesi, 0..1 */
  scroll: number;
  /** Yumusatilmis scroll - kamera bunu takip eder, ani sicramalari emer */
  scrollEased: number;
  /** Imlec, piksel cinsinden (viewport'a gore) */
  pointerX: number;
  pointerY: number;
  /** Imlec, -1..1 normalize (merkez 0) */
  pointerNx: number;
  pointerNy: number;
  /** Imlec ekranda mi */
  pointerActive: boolean;
  /** Imlecin uzerinde durdugu etkilesimli hedefin ekran kutusu (LiDAR taramasi bunu hedefler) */
  hoverRect: { x: number; y: number; w: number; h: number } | null;
  /** Uzerine gelinen hedef bir "konma" noktasi mi (data-lidar-perch).
      Boyleyse drone huzmeyi sondurup hedefin uzerine iniyor. */
  hoverPerch: boolean;
};

export const viewport: ViewportState = {
  scroll: 0,
  scrollEased: 0,
  pointerX: 0,
  pointerY: 0,
  pointerNx: 0,
  pointerNy: 0,
  pointerActive: false,
  hoverRect: null,
  hoverPerch: false,
};

/** Kare hizindan bagimsiz yumusatma (lerp'in delta-time'a duyarli hali). */
export function damp(current: number, target: number, lambda: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/** a..b araligini 0..1'e tasir; sahne zamanlamalarini okunur kilar. */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

/** Yumusak giris-cikis; sert kesimleri yumusatmak icin. */
export const smoothstep = (t: number) => t * t * (3 - 2 * t);
