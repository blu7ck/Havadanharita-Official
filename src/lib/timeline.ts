import { clamp, range, smoothstep } from "@/lib/viewport-state";

/**
 * Acilis sayfasi dort sahneden olusan tek bir inis.
 *
 * Ilerleme (0..1) surekli bir deger ama serbestce kaydirilmiyor: her
 * kaydirma hareketi dogrudan bir sonraki sahneye gecirir (bkz.
 * SceneStepper). Buradaki araliklar hangi anlatinin hangi sahnede
 * one ciktigini soyluyor.
 */
export const BEATS = {
  /** Atmosfer kenarinda karsilama: logo, referans seridi, navbar */
  atmosphere: [0.0, 0.2] as const,
  /** Kamera basini asagi egiyor, bulut katmanlarindan gecis */
  descent: [0.2, 0.52] as const,
  /** 90 derece dik cekim: Turkiye, hizmetler, sehir pinleri */
  map: [0.52, 0.82] as const,
  /** Ayni dik cekim, Canakkale'ye kadar yakinlasmis: hakkinda ve iletisim */
  canakkale: [0.82, 1.0] as const,
};

/** Sahne duraklari - her kaydirma hareketi bir sonrakine gecirir. */
export const SCENE_STOPS: readonly number[] = [0, 0.33, 0.66, 1];

export type Keyframe = {
  at: number;
  lat: number;
  lon: number;
  /** Kure merkezinden uzaklik (yaricap 100) */
  radius: number;
  /** 0 = tam dik nadir cekim, 90 = ufka bakis */
  pitch: number;
  fov: number;
};

/**
 * Kamera yolu: atmosfer kenarindan dik cekime, oradan Canakkale'ye.
 *
 * Aci secimlerinin arkasindaki geometri:
 * `r` yaricapindan bakildiginda dunyanin kenari (ufuk), nadir yonunden
 * asin(100/r) kadar acidadir. Kameranin ekran alt kenari `pitch - fov/2`
 * oldugundan, ufkun ekranin alt ceyreginde durmasi icin
 * `pitch ~= asin(100/r) + fov/4` gerekiyor. Acilis karesi bu hesapla kuruldu.
 *
 * Dik cekim yuksekligi de zorunlu: Turkiye dogu-bati ekseninde ~26 birim.
 * fov 48 ile tamaminin kadraja girmesi icin kameranin yuzeyden en az
 * ~30 birim yukarida olmasi gerekiyor - bu yuzden harita karesi r=132.
 *
 * Kapanis karesi ayni dik cekimi surduruyor, yalnizca iki ofisi birden
 * kadraja aliyor. Izmir (38.46) ile Canakkale (40.15) arasi 1.7 enlem
 * derecesi, yani kure olceginde ~3 birim; fov 46 ile bunun rahatca
 * sigmasi icin kamera yuzeyden ~10 birim yukarida olmali (r=110).
 * Odak noktasi ikisinin ortasindan bir tik batida: sehirler kadrajin sag
 * yarisinda kaliyor, sol yari metne birakiliyor.
 */
export const CAMERA_PATH: Keyframe[] = [
  { at: 0.0, lat: 39.0, lon: 35.2, radius: 175, pitch: 46, fov: 42 },
  { at: 0.12, lat: 39.0, lon: 35.2, radius: 167, pitch: 43, fov: 42 },
  { at: 0.26, lat: 39.0, lon: 35.2, radius: 156, pitch: 34, fov: 44 },
  { at: 0.33, lat: 39.0, lon: 35.2, radius: 150, pitch: 28, fov: 45 },
  { at: 0.5, lat: 39.0, lon: 35.2, radius: 140, pitch: 13, fov: 46 },
  { at: 0.6, lat: 39.0, lon: 35.2, radius: 134, pitch: 3, fov: 48 },
  { at: 0.66, lat: 39.0, lon: 35.2, radius: 132, pitch: 0, fov: 48 },
  /* Dik cekim korunuyor; degisen tek sey odak ve yukseklik. */
  { at: 0.82, lat: 39.4, lon: 31.5, radius: 124, pitch: 0, fov: 47 },
  { at: 0.92, lat: 39.35, lon: 27.4, radius: 116, pitch: 0, fov: 46 },
  { at: 1.0, lat: 39.3, lon: 26.15, radius: 110, pitch: 0, fov: 46 },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Ilerlemeyi kamera durumuna cevirir. */
export function sampleCamera(p: number): Omit<Keyframe, "at"> {
  const path = CAMERA_PATH;
  if (p <= path[0].at) return path[0];
  if (p >= path[path.length - 1].at) return path[path.length - 1];

  let i = 0;
  while (i < path.length - 2 && path[i + 1].at < p) i++;
  const a = path[i];
  const b = path[i + 1];
  const t = smoothstep(clamp((p - a.at) / (b.at - a.at)));

  return {
    lat: lerp(a.lat, b.lat, t),
    lon: lerp(a.lon, b.lon, t),
    radius: lerp(a.radius, b.radius, t),
    pitch: lerp(a.pitch, b.pitch, t),
    fov: lerp(a.fov, b.fov, t),
  };
}

/**
 * Bulut katmanlarinin acilma penceresi. Hangi katmanin ne kadar gorunecegini
 * kameranin o katmana olan uzakligi belirliyor (bkz. CloudDeck); buradaki
 * egri yalnizca inisin bulutlu bolumunu aciyor ve kapatiyor.
 *
 * Dik cekimden once tamamen kapanmali: harita sahnesinde kamera bir bulut
 * katmaninin hemen ustunde kaliyor ve katman Turkiye'nin uzerine sis gibi
 * seriliyordu.
 */
export const cloudDensity = (p: number) => {
  const rise = smoothstep(range(p, 0.14, 0.26));
  const fall = 1 - smoothstep(range(p, 0.5, 0.62));
  return Math.min(rise, fall);
};

/** Yildizlar yalnizca atmosfer kenarinda gorunur, inerken soner. */
export const starOpacity = (p: number) => 1 - smoothstep(range(p, 0.14, 0.4));

/**
 * Bir anlatinin ne kadar "acik" oldugu: 0 kapali, 1 tam gorunur.
 *
 * Uc araliklar solmaz: sifirdan baslayan acilis karesi giris solmasi
 * uygulasa sayfa ilk acildiginda bos gorunurdu; bire kadar giden kapanis
 * karesi cikis solmasi uygulasa son sahnede icerik kaybolurdu.
 */
export function beatOpacity(p: number, [start, end]: readonly [number, number], fade = 0.05) {
  const inn = start <= 0 ? 1 : smoothstep(range(p, start, start + fade));
  const out = end >= 1 ? 1 : 1 - smoothstep(range(p, end - fade, end));
  return Math.min(inn, out);
}
