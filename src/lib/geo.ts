import * as THREE from "three";

/** Sahnedeki dunyanin yaricapi. Tum konumlandirma bunun uzerinden hesaplanir. */
export const GLOBE_RADIUS = 100;

export type Ring = [number, number][];
export type GeoGeometry =
  | { type: "Polygon"; coordinates: Ring[] }
  | { type: "MultiPolygon"; coordinates: Ring[][] };

/**
 * Cografi koordinati kure uzerinde bir noktaya cevirir.
 * Sahne yonelimi: +Y kuzey kutbu, 0 boylam -Z yonune bakar.
 */
export function latLonToVec3(lat: number, lon: number, radius = GLOBE_RADIUS, out = new THREE.Vector3()) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon);
  return out.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

/** Bir noktanin uzerinde durdugu yuzeyin disa bakan normali. */
export function surfaceNormal(lat: number, lon: number) {
  return latLonToVec3(lat, lon, 1).normalize();
}

/**
 * Bir koordinattaki yerel cerceve: +Y yuzey normali, +Z kuzey, +X bati.
 *
 * `setFromUnitVectors` ile kurulan cerceve en kisa donusu sectigi icin
 * yatay eksenlerin nereye bakacagi belirsiz kalir. Yerel sahnede neyin
 * kuzeye baktigini bilmek gerektiginden cerceve burada acikca kuruluyor.
 *
 * `headingDeg` cerceveyi kendi dikey ekseni etrafinda cevirir - yerel
 * sahnenin kamera karsisinda nasil duracagini ayarlamak icin.
 */
export function localFrameQuaternion(lat: number, lon: number, headingDeg = 0) {
  const up = surfaceNormal(lat, lon);
  const north = new THREE.Vector3(0, 1, 0).projectOnPlane(up).normalize();
  // Sag el sistemi icin X = up x north (bati); boylece X x Y = Z (kuzey) olur.
  const west = new THREE.Vector3().crossVectors(up, north).normalize();

  const q = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(west, up, north)
  );
  if (headingDeg !== 0) {
    q.multiply(
      new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        THREE.MathUtils.degToRad(headingDeg)
      )
    );
  }
  return q;
}

const eachRing = (geometry: GeoGeometry, fn: (ring: Ring) => void) => {
  if (geometry.type === "Polygon") geometry.coordinates.forEach(fn);
  else geometry.coordinates.forEach((poly) => poly.forEach(fn));
};

/**
 * GeoJSON sinirlarini kure yuzeyine oturan cizgi parcalarina cevirir.
 * `elevation` sinirin yuzeyden ne kadar yukarida duracagini belirler
 * (z-fighting'i onlemek ve sinirin havada asili durmasi icin).
 */
export function geoToLineSegments(geometry: GeoGeometry, radius = GLOBE_RADIUS, elevation = 0.15) {
  const positions: number[] = [];
  const r = radius + elevation;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();

  eachRing(geometry, (ring) => {
    for (let i = 0; i < ring.length - 1; i++) {
      latLonToVec3(ring[i][1], ring[i][0], r, a);
      latLonToVec3(ring[i + 1][1], ring[i + 1][0], r, b);
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

/**
 * Ulke dolgusu: halkalari duzlemde ucgenlere ayirip vertex'leri kureye
 * yansitir. Turkiye gibi dar bir enlem araliginda bozulma gozle gorulmez.
 */
export function geoToSurfaceMesh(geometry: GeoGeometry, radius = GLOBE_RADIUS, elevation = 0.05) {
  const positions: number[] = [];
  const r = radius + elevation;
  const v = new THREE.Vector3();

  const polygons: Ring[][] = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;

  for (const poly of polygons) {
    const [outer, ...holes] = poly;
    if (!outer || outer.length < 4) continue;

    const contour = outer.map(([lon, lat]) => new THREE.Vector2(lon, lat));
    const holeContours = holes.map((h) => h.map(([lon, lat]) => new THREE.Vector2(lon, lat)));

    /* Ucgenlestirme tek bir bozuk halkada (kendini kesen sinir, sifir
       alanli parca) hata atabiliyor. Dunya karalari 125 poligon; birinin
       hatasi tum katmani - ve onunla ayni Suspense agacindaki kureyi -
       goturmemeli, o poligon sessizce atlanmali. */
    let faces: number[][];
    try {
      faces = THREE.ShapeUtils.triangulateShape(contour, holeContours);
    } catch {
      continue;
    }

    const all = [...contour, ...holeContours.flat()];
    for (const face of faces) {
      for (const idx of face) {
        const p = all[idx];
        if (!p) continue;
        latLonToVec3(p.y, p.x, r, v);
        positions.push(v.x, v.y, v.z);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Bir geometrinin cografi sinir kutusu - kamerayi cerceveye oturtmak icin. */
export function geoBounds(geometry: GeoGeometry) {
  let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
  eachRing(geometry, (ring) => {
    for (const [lon, lat] of ring) {
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
  });
  return { minLon, maxLon, minLat, maxLat, centerLon: (minLon + maxLon) / 2, centerLat: (minLat + maxLat) / 2 };
}
