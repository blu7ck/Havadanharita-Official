/**
 * Favicon ve paylasim gorsellerini KAYNAK LOGODAN uretir.
 *
 *   npm run marka
 *
 * Neden script: bu dosyalar elle hazirlanmis birer ikili degil, tek bir
 * kaynagin (public/logo/havadanharita.PNG) turevleri. Logo degistiginde
 * "hangisi neydi" diye ugrasmak yerine komut tekrar calistiriliyor.
 *
 * Uretilenler - Next dosya kuralina gore yerlestiriliyor, ayrica metadata
 * yazmaya gerek yok; framework <link> ve <meta> etiketlerini kendisi
 * basiyor:
 *
 *   src/app/icon.png            512x512   tarayici sekmesi / yer imi
 *   src/app/apple-icon.png      180x180   iOS ana ekran
 *   src/app/opengraph-image.png 1200x630  WhatsApp, LinkedIn, X onizlemesi
 *
 * IKI FARKLI KIRPMA var ve sebebi su:
 *
 *   Ikonlar YAZISIZ isareti kullaniyor - yalnizca sari kanat ve pervane.
 *   Sekme ikonu cogu zaman 16-32px cizilir; o olcekte "HAVADAN HARITA"
 *   yazisi okunmuyor, gri bir lekeye donusup isaretin siluetini de
 *   bulaniklastiriyor. Yazi atilinca 16px'te bile kanat silueti ayirt
 *   ediliyor.
 *
 *   Paylasim gorseli TAM KILIDI kullaniyor - 1200x630'da yazi rahat
 *   okunuyor ve zaten amac markanin adini gostermek.
 *
 * Kirpma noktalari sabit sayi degil, goruntuden olculuyor: logo
 * degistiginde script yeniden hesapliyor.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const KAYNAK = "public/logo/havadanharita.PNG";

/* Zemin SAF SIYAH: kaynak logonun kendi zemini #000000 ve marka siyahi
   (#070707) ile birlestirildiginde isaretin cevresinde gorunur bir
   dikdortgen dikis kaliyordu. */
const SIYAH = { r: 0, g: 0, b: 0, alpha: 1 }; // --color-void
const SARI = { r: 255, g: 205, b: 0, alpha: 1 }; // --color-brand

/**
 * Kaynaktaki iki sinir kutusu:
 *   gorunur - siyah/seffaf cevre disindaki her sey (tam kilit)
 *   beyaz   - ust chevron + "HAVADAN" yazisi; yazinin nerede bittigini
 *             buradan ogreniyoruz
 */
async function sinirlar(dosya) {
  const { data, info } = await sharp(dosya)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;

  const kutu = (test) => {
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * C;
        if (!test(data[i], data[i + 1], data[i + 2], data[i + 3])) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1, bottom: y1 };
  };

  return {
    gorunur: kutu((r, g, b, a) => a > 128 && (r > 40 || g > 40 || b > 40)),
    beyaz: kutu((r, g, b, a) => a > 128 && r > 200 && g > 200 && b > 200),
  };
}

const { gorunur, beyaz } = await sinirlar(KAYNAK);

/* Yazinin hemen altindan kes. Pay, yazinin alt kavislerinin
   (Ğ, ğ gibi) tasmasina karsi. */
const pay = Math.round(gorunur.height * 0.02);
const isaretUst = beyaz.bottom + pay;
const yazisiz = {
  left: gorunur.left,
  top: isaretUst,
  width: gorunur.width,
  height: gorunur.top + gorunur.height - isaretUst,
};

console.log("tam kilit :", JSON.stringify(gorunur));
console.log("yazısız   :", JSON.stringify(yazisiz));

const kilitBuf = await sharp(KAYNAK).extract(gorunur).toBuffer();
const isaretBuf = await sharp(KAYNAK).extract(yazisiz).toBuffer();

/* --- ikonlar --- */
/* Kenar boslugu dar: isaret 3:1 oraninda, karede zaten dikeyde bol yer
   kaliyor. Genis bir pay eklemek onu iyice kucultuyordu. */
const IKON_KENAR = 0.03;

async function ikon(hedef, boyut) {
  const ic = Math.round(boyut * (1 - IKON_KENAR * 2));
  const katman = await sharp(isaretBuf)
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

const ogKilit = await sharp(kilitBuf)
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

console.log("\nKaynak logo değiştiğinde bu komutu tekrar çalıştır:  npm run marka");
