import https from "node:https";
import { Readable } from "node:stream";
import type { NextRequest } from "next/server";

/**
 * Eski hostingdeki dosyalar icin koprü.
 *
 * Site Vercel'e tasinmadan once alan adi dogrudan IHS hostingini
 * gosteriyordu; FTP ile httpdocs altina yuklenen her sey (nokta bulutu
 * goruntuleyicileri, 360 turlar...) www.havadanharita.com/<klasor>/...
 * adresinden aciliyordu ve bu linkler musterilere dagitildi. DNS artik
 * Vercel'i gosterdigi icin o linkler 404 veriyordu.
 *
 * next.config.ts'deki `fallback` rewrite, sitede karsiligi OLMAYAN her
 * adresi buraya yonlendiriyor; bu handler dosyayi hostingden cekip aynen
 * dondurur. Sitenin kendi sayfalari buraya hic ugramaz.
 *
 * Neden dogrudan IP + Host basligi: hosting sunucusu (Plesk) dosyayi
 * yalnizca tanidigi bir alan adiyla veriyor; IP ile istenince 404. Tanidigi
 * ad da www — ama www DNS'te Vercel'e gidiyor. Bu yuzden baglanti IP'ye
 * aciliyor, TLS ve Host basliginda www kullaniliyor (sertifika www icin
 * gecerli, dogrulama kapatilmadi). Bunu yalnizca node:https yapabiliyor;
 * fetch Host basligini degistirmeye izin vermiyor.
 *
 * IHS hosting sunucusu degisirse yalnizca HOSTING_IP guncellenir
 * (FTP'deki sunucu adresi ile ayni).
 */
const HOSTING_IP = "185.216.113.60";
const HOSTING_NAME = "www.havadanharita.com";
const PREFIX = "/eski-hosting";

/* Tarayicidan hostinge aktarilan basliklar. Range, Potree gibi
   goruntuleyicilerin buyuk .bin dosyalarini parca parca okumasi icin sart.
   Accept-Encoding bilincli olarak aktarilmiyor: sikistirmayi Vercel yapiyor,
   ikisi ust uste binerse icerik bozuk gelir. */
const REQUEST_HEADERS = ["range", "if-none-match", "if-modified-since", "accept", "user-agent"];

const RESPONSE_HEADERS = [
  "content-type",
  "content-length",
  "content-range",
  "accept-ranges",
  "etag",
  "last-modified",
  "cache-control",
  "expires",
  "location",
  "access-control-allow-origin",
];

/* httpdocs'ta eski bir WordPress kurulumu duruyor. Kopru yalnizca FTP ile
   yuklenen statik klasorler icin; WordPress'in giris/yonetim yollari ve
   PHP betikleri yeni alan adi uzerinden disariya acilmiyor. Gizli
   dosyalar (.htaccess, .git ...) da ayni sekilde. */
const BLOCKED = /^\/(wp-|xmlrpc\.php)|\.php(\/|$)|\/\./i;

async function proxy(request: NextRequest, method: "GET" | "HEAD"): Promise<Response> {
  const { pathname, search } = request.nextUrl;
  const path = pathname.startsWith(PREFIX) ? pathname.slice(PREFIX.length) || "/" : pathname;

  /* %2D gibi kodlanmis karakterlerle engeli atlamak mumkun olmasin diye
     kontrol cozulmus yol uzerinde yapiliyor. */
  let decoded: string;
  try {
    decoded = decodeURIComponent(path);
  } catch {
    return new Response("Bad Request", { status: 400 });
  }
  if (decoded === "/" || BLOCKED.test(decoded)) {
    return new Response("Not Found", { status: 404 });
  }

  const headers: Record<string, string> = { host: HOSTING_NAME };
  for (const name of REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers[name] = value;
  }

  const upstream = await new Promise<import("node:http").IncomingMessage>((resolve, reject) => {
    const req = https.request(
      {
        host: HOSTING_IP,
        servername: HOSTING_NAME,
        port: 443,
        method,
        path: `${path}${search}`,
        headers,
        timeout: 20_000,
      },
      resolve,
    );
    req.on("timeout", () => req.destroy(new Error("hosting zaman asimi")));
    req.on("error", reject);
    req.end();
  }).catch(() => null);

  if (!upstream) {
    return new Response("Dosya sunucusuna ulasilamadi.", { status: 502 });
  }

  const responseHeaders = new Headers();
  for (const name of RESPONSE_HEADERS) {
    const value = upstream.headers[name];
    if (typeof value === "string") responseHeaders.set(name, value);
  }

  const status = upstream.statusCode ?? 502;
  const hasBody = method === "GET" && status !== 204 && status !== 304;
  if (!hasBody) {
    upstream.resume();
    return new Response(null, { status, headers: responseHeaders });
  }

  return new Response(Readable.toWeb(upstream) as ReadableStream, { status, headers: responseHeaders });
}

export function GET(request: NextRequest) {
  return proxy(request, "GET");
}

export function HEAD(request: NextRequest) {
  return proxy(request, "HEAD");
}
