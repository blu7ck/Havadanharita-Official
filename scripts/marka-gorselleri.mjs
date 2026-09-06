/**
 * Favicon ve paylasim gorsellerini kaynak dosyalardan uretir.
 *
 *   npm run marka
 *
 * Neden script: bu dosyalar elle hazirlanmis birer ikili degil, kaynak
 * gorsellerin turevleri. Kaynak degistiginde "hangisi neydi" diye
 * ugrasmak yerine komut tekrar calistiriliyor.
 *
 * Uretilenler - Next dosya kuralina gore yerlestiriliyor, ayrica metadata
 * yazmaya gerek yok; framework <link> ve <meta> etiketlerini kendisi
 * basiyor:
 *
 *   src/app/icon.png            512x512   tarayici sekmesi / yer imi
 *   src/app/apple-icon.png      180x180   iOS ana ekran
 *   src/app/opengraph-image.png 1200x630  WhatsApp, LinkedIn, X onizlemesi
 *
 * IKI FARKLI KAYNAK var:
 *
 *   Ikonlar public/favicon.png - yazisiz rozet. Sekme ikonu cogu zaman
 *   16-32px cizilir; o olcekte "HAVADAN HARITA" yazisi okunmuyor, gri bir
 *   lekeye donusup rozetin siluetini de bulaniklastiriyor.
 *
 *   Paylasim gorseli public/logo/havadanharita.PNG - tam kilit.
 *   1200x630'da yazi rahat okunuyor ve zaten amac markanin adini
 *   gostermek.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const IKON_KAYNAK = "public/favicon.png";
const KILIT_KAYNAK = "public/logo/havadanharita.PNG";

/**
 * Zemin SAF SIYAH, seffaf DEGIL.
 *
 * Kaynak rozet seffaf zeminli ve ust chevron'u beyaz. Seffaf birakilsa
 * acik renkli sekme cubugunda (Chrome'un acik temasi, macOS Safari)
 * chevron kayboluyor ve geriye yalnizca sari kanat kaliyor - rozet
 * olmaktan cikip tek basina duran bir kanca gibi gorunuyor. Siyah zemin
 * her iki temada da isaretin tamamini gosteriyor.
 *
 * Marka siyahi (#070707) degil saf siyah: tam kilidin kendi zemini
 * #000000 ve ikisi birlestiginde isaretin cevresinde gorunur bir
 * dikdortgen dikis kaliyordu.
 */
const SIYAH = { r: 0, g: 0, b: 0, alpha: 1 }; // --color-void
const SARI = { r: 255, g: 205, b: 0, alpha: 1 }; // --color-brand

/** Seffaf/siyah cerceveyi atip yalnizca isaretin sinirlarini dondurur. */
async function gorunurSinir(dosya) {
  const { data, info } = await sharp(dosya)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;

  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * C;
      const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
      if (a < 128 || (r < 40 && g < 40 && b < 40)) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}

/* --- ikonlar --- */

const rozetSinir = await gorunurSinir(IKON_KAYNAK);
console.log("rozet     :", JSON.stringify(rozetSinir));
const rozet = await sharp(IKON_KAYNAK).extract(rozetSinir).toBuffer();

/* Kenar boslugu dar: rozet yatay (yaklasik 1,6:1), karede zaten dikeyde
   yer kaliyor. Genis bir pay eklemek onu iyice kucultuyordu. */
const IKON_KENAR = 0.05;

async function ikon(hedef, boyut) {
  const ic = Math.round(boyut * (1 - IKON_KENAR * 2));
  const katman = await sharp(rozet)
    .resize({ width: ic, height: ic, fit: "inside" })
    .toBuffer();

  await sharp({ create: { width: boyut, height: boyut, channels: 4, background: SIYAH } })
    .composite([{ input: katman, gravity: "centre" }])
    .png()
    .toFile(hedef);
  console.log("yazıldı:", hedef, boyut + "x" + boyut);
}

await mkdir("src/app", { recursive: true });
await ikon("src/app/icon.png", 512);
await ikon("src/app/apple-icon.png", 180);

/* --- paylasim gorseli --- */

const OG_W = 1200;
const OG_H = 630;

const kilitSinir = await gorunurSinir(KILIT_KAYNAK);
console.log("tam kilit :", JSON.stringify(kilitSinir));

const ogKilit = await sharp(KILIT_KAYNAK)
  .extract(kilitSinir)
  .resize({ width: Math.round(OG_W * 0.62), fit: "inside" })
  .toBuffer();

await sharp({ create: { width: OG_W, height: OG_H, channels: 4, background: SIYAH } })
  .composite([
    { input: ogKilit, gravity: "centre" },
    /* Alt kenarda ince marka seridi: bos siyah bir kare yerine "bir yere
       ait" gorunmesini sagliyor. */
    {
      input: { create: { width: OG_W, height: 6, channels: 4, background: SARI } },
      gravity: "south",
    },
  ])
  .png()
  .toFile("src/app/opengraph-image.png");
console.log("yazıldı: src/app/opengraph-image.png", OG_W + "x" + OG_H);

console.log("\nKaynak görseller değiştiğinde bu komutu tekrar çalıştır:  npm run marka");
