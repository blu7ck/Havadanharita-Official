import type { Metadata, Viewport } from "next";
import { Roboto, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { LidarCursor } from "@/components/cursor/LidarCursor";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { Analytics } from "@/components/analytics/Analytics";
import { SITE_URL } from "@/lib/site";

/* Arayuzun tamami tek ailede: navbar tasariminda kullanilan neo-grotesk.
   Duz R bacagi, egik kesik t ve genis apertürler Roboto'yu isaret ediyor. */
const roboto = Roboto({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-roboto",
  display: "swap",
});

/* Yalnizca telemetri icin: koordinat, irtifa ve olcum degerleri.
   Sabit genislik burada islevsel - rakamlar degisirken satir oynamiyor. */
const monoTech = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-mono-tech",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Havadan Harita | Drone ile Haritalama, Fotogrametri ve LiDAR",
    template: "%s | Havadan Harita",
  },
  description:
    "İnsansız hava araçlarıyla yüksek hassasiyetli haritalama: fotogrametri, LiDAR lazer tarama, ortofoto, sayısal yüzey modeli ve 3B modelleme hizmetleri.",
  keywords: [
    "havadan haritalama",
    "drone harita",
    "fotogrametri",
    "LiDAR",
    "ortofoto",
    "sayısal yüzey modeli",
    "3B modelleme",
    "insansız hava aracı",
  ],
  /* PAYLASIM KARTI metinleri arama sonucununkinden AYRI.
     Yukaridaki `title` ve `description` arama motoru icin yazildi -
     anahtar kelime tasiyorlar ve uzunlar. WhatsApp veya LinkedIn'de
     paylasilan bir baglantida ise gorseli zaten marka dolduruyor;
     yanina anahtar kelime dizmek kart metnini gurultuye ceviriyordu.
     Burada marka adi ve tek cumlelik tanim duruyor. */
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "Havadan Harita",
    title: "Havadan Harita",
    description: "Profesyonel Haritalama ve Yazılım Hizmetleri",
  },
  /* Kart tipi acikca "buyuk gorsel": varsayilan `summary` kucuk bir
     kare kirpiyor ve 1200x630'luk paylasim gorselinin ortasindan bir
     parca gosteriyor. Gorselin kendisi ayrica yazilmiyor - Next
     src/app/opengraph-image.png dosyasini hem og:image hem twitter:image
     olarak basiyor (bkz. scripts/marka-gorselleri.mjs). */
  twitter: {
    card: "summary_large_image",
    title: "Havadan Harita",
    description: "Profesyonel Haritalama ve Yazılım Hizmetleri",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#070707",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${roboto.variable} ${monoTech.variable}`}>
      <body>
        {children}
        <LidarCursor />

        {/* Gercek ziyaretcilerden Core Web Vitals olcumu.
            Bu sitede ozellikle anlamli: acilis sayfasi bir WebGL sahnesi
            calistiriyor ve laboratuvar testleri o yukun gercek cihazlardaki
            karsiligini gostermiyor. Cerez kullanmiyor, onay bandi
            gerektirmiyor, gorunur arayuzu yok.
            Yalnizca Vercel uzerinde veri toplar; yerelde sessizce durur. */}
        <SpeedInsights />

        {/* Cerezsiz sayfa/ziyaretci sayimi. GA4'un onay reddi yuzunden
            sistematik olarak eksik cikan rakamini tamamliyor: onay
            vermeyen ziyaretci burada sayiliyor. Onay bandi gerektirmiyor. */}
        <VercelAnalytics />

        {/* GA4 + KVKK onay bandi. Olcum kimligi tanimli degilse hicbir sey
            render etmiyor - band da cikmiyor. */}
        <Analytics />
      </body>
    </html>
  );
}
