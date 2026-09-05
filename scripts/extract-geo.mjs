/**
 * Natural Earth (world-atlas TopoJSON) verisinden sahnede ihtiyac duydugumuz
 * sinirlari cikarip public/geo altina hafif GeoJSON olarak yazar.
 * Calistirma: node scripts/extract-geo.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const atlas = (f) => JSON.parse(readFileSync(require.resolve(`world-atlas/${f}`), "utf8"));

const TR_ID = "792"; // ISO 3166-1 numeric
// Turkiye sahnesinde ufuk cizgisini dolduran komsular
const NEIGHBOURS = ["300", "196", "268", "051", "031", "364", "368", "760", "422", "372", "826"];

/** Koordinatlari sabit ondalik hassasiyete yuvarlayarak dosya boyutunu dusurur. */
const round = (geom, p = 3) => {
  const f = 10 ** p;
  const walk = (c) =>
    typeof c[0] === "number" ? [Math.round(c[0] * f) / f, Math.round(c[1] * f) / f] : c.map(walk);
  return { ...geom, coordinates: walk(geom.coordinates) };
};

const write = (name, data) => {
  const json = JSON.stringify(data);
  writeFileSync(`public/geo/${name}.json`, json);
  console.log(`  public/geo/${name}.json  ${(json.length / 1024).toFixed(1)} KB`);
};

// 1) Dunya karalari - globe silueti (kaba cozunurluk yeter)
const land = atlas("land-110m.json");
write("land-110m", round(feature(land, land.objects.land).features[0].geometry, 2));

// 2) Turkiye - yakin plan sinir (yuksek cozunurluk)
const c50 = atlas("countries-50m.json");
const countries50 = feature(c50, c50.objects.countries).features;
const tr = countries50.find((d) => d.id === TR_ID);
if (!tr) throw new Error("Turkiye bulunamadi (id 792)");
write("turkey-50m", round(tr.geometry, 3));

// 3) Komsular - baglam katmani
const neighbours = countries50
  .filter((d) => NEIGHBOURS.includes(d.id))
  .map((d) => ({ id: d.id, name: d.properties?.name ?? null, geometry: round(d.geometry, 2) }));
write("neighbours-50m", neighbours);

console.log(`\nTurkiye: ${tr.properties?.name} | komsu katman: ${neighbours.length} ulke`);
