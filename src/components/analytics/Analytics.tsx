"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

/**
 * GA4 ve KVKK onay bandi.
 *
 * Tasarim karari — gtag ONAY VERILMEDEN HIC YUKLENMIYOR.
 *
 * Google'in Consent Mode'u, izin reddedilse bile gtag.js'i yukleyip
 * cerezsiz sinyal gondermeye izin veriyor. Teknik olarak mumkun ama
 * "reddettim, yine de veri gitti" savunmasi zayif. Burada daha net bir
 * cizgi tercih edildi: karar verilmemisse ya da reddedilmisse Google'a
 * tek bir istek bile cikmiyor. Bedeli modelleme verisini kaybetmek; bu
 * olcekte onemsiz.
 *
 * Olcum kimligi (NEXT_PUBLIC_GA_ID) tanimli degilse bilesen HICBIR SEY
 * render etmiyor - band da cikmiyor. Boylece yerelde, preview'da ve
 * kimlik girilmeden once site tamamen eskisi gibi davraniyor.
 *
 * DIKKAT: NEXT_PUBLIC_ ile baslayan degiskenler DERLEME ANINDA koda
 * gomuluyor. Vercel'de ekledikten sonra yeniden deploy gerekiyor.
 *
 * `useSearchParams` bilincli olarak KULLANILMIYOR: kok layout'ta o kanca
 * butun sayfalari istemci tarafina cekip statik uretimi bozuyor (ayni
 * tuzaga /projeler listesinde dusulmustu). Sorgu dizesi gonderim aninda
 * dogrudan window.location'dan okunuyor.
 */

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const STORAGE_KEY = "hh-cerez-onayi";

type Consent = "bilinmiyor" | "kabul" | "ret";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function readConsent(): Consent {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v === "kabul" || v === "ret" ? v : "bilinmiyor";
  } catch {
    /* Ozel sekme veya depolama kapali: her acilista sorulur. */
    return "bilinmiyor";
  }
}

function writeConsent(value: Consent) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* Yazilamazsa da oturum icinde karar gecerli kalir. */
  }
}

/** Diger bilesenlerin (cerez politikasi sayfasi) karari sifirlamasi icin. */
export function clearStoredConsent() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* yok say */
  }
}

export function Analytics() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<Consent>("bilinmiyor");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setConsent(readConsent());
  }, []);

  /* Tek sayfa gezinmelerinde gorunum bildirimi. gtag yapilandirmasinda
     send_page_view kapali; ilk gorunum de buradan gidiyor, boylece ilk
     sayfa iki kez sayilmiyor. */
  useEffect(() => {
    if (consent !== "kabul" || !GA_ID) return;
    window.dataLayer = window.dataLayer ?? [];
    if (!window.gtag) {
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer!.push(args);
      };
    }
    window.gtag("event", "page_view", {
      page_path: pathname + window.location.search,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname, consent]);

  const decide = useCallback((value: Exclude<Consent, "bilinmiyor">) => {
    writeConsent(value);
    setConsent(value);
  }, []);

  if (!GA_ID) return null;
  /* Sunucu render'i ile ilk istemci render'i ayni kalsin diye. */
  if (!mounted) return null;
  /* Yonetim paneli bir calisma araci; ne olculuyor ne de band gosteriliyor. */
  if (pathname?.startsWith("/admin")) return null;

  return (
    <>
      {consent === "kabul" && (
        <>
          <Script
            id="ga-src"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          />
          <Script id="ga-config" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('consent', 'default', {
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                analytics_storage: 'granted'
              });
              gtag('config', '${GA_ID}', {
                send_page_view: false,
                anonymize_ip: true
              });
            `}
          </Script>
        </>
      )}

      {consent === "bilinmiyor" && <ConsentBanner onDecide={decide} />}
    </>
  );
}

function ConsentBanner({
  onDecide,
}: {
  onDecide: (value: "kabul" | "ret") => void;
}) {
  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Çerez tercihi"
      className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-3xl rounded-2xl border border-ash/70
                 bg-black/95 p-4 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.95)] backdrop-blur-xl
                 sm:inset-x-6 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <p className="min-w-0 flex-1 text-[0.8125rem] leading-relaxed text-mist">
          Siteyi nasıl kullandığınızı anlamak için isteğe bağlı ölçüm çerezleri kullanmak
          istiyoruz. Reddederseniz hiçbir ölçüm çerezi yazılmaz; site aynı şekilde çalışır.{" "}
          <Link
            href="/cerez-politikasi"
            data-lidar-target
            className="text-brand underline underline-offset-2 transition-colors hover:text-brand-bright
                       outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Ayrıntılar
          </Link>
        </p>

        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => onDecide("ret")}
            className="rounded-lg border border-ash px-4 py-2.5 text-[0.8125rem] text-smoke
                       transition-colors hover:border-frost/40 hover:text-paper
                       outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Reddet
          </button>
          <button
            type="button"
            onClick={() => onDecide("kabul")}
            className="rounded-lg bg-brand px-4 py-2.5 font-display text-[0.75rem] font-bold uppercase
                       tracking-[0.12em] text-void transition-colors hover:bg-brand-bright
                       outline-none focus-visible:ring-2 focus-visible:ring-paper"
          >
            Kabul et
          </button>
        </div>
      </div>
    </div>
  );
}
