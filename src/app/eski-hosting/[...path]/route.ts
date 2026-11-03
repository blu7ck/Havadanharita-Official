import https from "node:https";
import { Readable } from "node:stream";
import type { TLSSocket } from "node:tls";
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
 * aciliyor, TLS ve Host basliginda www kullaniliyor. Bunu yalnizca
 * node:https yapabiliyor; fetch Host basligini degistirmeye izin vermiyor.
 *
 * Sertifika neden sabitlendi: hostingdeki Let's Encrypt sertifikasi
 * 1 Kasim 2026'da doldu ve YENILENEMEZ — Let's Encrypt alan adinin o
 * sunucuyu gosterdigini dogrulamak istiyor, alan adi ise artik Vercel'i
 * gosteriyor. IHS paneli de alt alan adina sertifika vermiyor. Bu yuzden
 * baglanti, zincir dogrulamasi gecmese bile, YALNIZCA asagidaki parmak
 * izine sahip sertifikayla kabul ediliyor. Ayni sertifikayi sunabilmek icin
 * hostingdeki ozel anahtar gerekir; araya giren biri bunu taklit edemez.
 * Hostinge ileride gecerli bir sertifika gelirse baglanti normal yoldan
 * gecer, sabitlemeye gerek kalmaz.
 *
 * Kopru yine 502 verirse: Vercel loglarinda "eski-hosting" satirina bak.
 * "tanimsiz sertifika" yaziyorsa hostingdeki sertifika degismistir; yeni
 * parmak izi su komutla alinip HOSTING_CERT_SHA256'ya yazilir:
 *   openssl s_client -connect 185.216.113.60:443 -servername www.havadanharita.com \
 *     </dev/null | openssl x509 -noout -fingerprint -sha256
 *
 * IHS hosting sunucusu degisirse HOSTING_IP guncellenir (FTP'deki sunucu
 * adresi ile ayni) ve parmak izi yukaridaki gibi yeniden alinir.
 */
const HOSTING_IP = "185.216.113.60";
const HOSTING_NAME = "www.havadanharita.com";
const HOSTING_CERT_SHA256 =
  "E0:DA:2C:37:5F:B8:D8:7F:06:29:E6:C8:78:C6:0A:58:8E:B2:C6:68:87:46:5A:C2:8D:A2:19:42:FB:7E:67:08";
const PREFIX = "/eski-hosting";

/* TLS oturum devami (session resumption) KAPALI. Devam eden oturumda sunucu
   sertifikayi yeniden gondermez, parmak izi okunamaz ve baglanti reddedilir;
   ilk istekten sonraki her yeni baglanti 502 veriyordu. Acik kalan
   (keep-alive) baglantilar sorun degil, onlarda sertifika zaten okunmus. */
const hostingAgent = new https.Agent({ keepAlive: true, maxCachedSessions: 0 });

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
        /* Kontrol asagida, yanit kullanilmadan once yapiliyor. */
        rejectUnauthorized: false,
        agent: hostingAgent,
      },
      (res) => {
        const socket = res.socket as TLSSocket;
        /* Baglanti kapanmissa getPeerCertificate() null doner; o da reddedilir. */
        if (!socket.authorized && socket.getPeerCertificate()?.fingerprint256 !== HOSTING_CERT_SHA256) {
          res.destroy();
          reject(new Error(`tanimsiz sertifika (${socket.authorizationError})`));
          return;
        }
        resolve(res);
      },
    );
    req.on("timeout", () => req.destroy(new Error("hosting zaman asimi")));
    req.on("error", reject);
    req.end();
  }).catch((error: unknown) => {
    console.error("eski-hosting:", error instanceof Error ? error.message : error);
    return null;
  });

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
