import type { Metadata, Viewport } from "next";
import { Roboto, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { LidarCursor } from "@/components/cursor/LidarCursor";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { Analytics } from "@/components/analytics/Analytics";
import { SITE_URL, MARKA_KARTI } from "@/lib/site";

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
  /* 155 karakterin altinda: fazlasini Google kesiyor ve cumle yarida
     kaliyor. */
  description:
    "İnsansız hava araçlarıyla yüksek hassasiyetli haritalama: fotogrametri, LiDAR tarama, ortofoto, sayısal yüzey modeli ve 3B modelleme.",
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
  /**
   * IKONLAR ELLE TANIMLI, Next dosya kurali (app/icon.png) KULLANILMIYOR.
   *
   * O kural adrese icerik hash'i ekliyor - /icon.png?icon.452lpg... - ve
   * dosya her degistiginde hash de degisiyor. Google'in favicon dokumani
   * "favicon URL'si kararli olmali, sik degistirme" diyor; ikon birkac kez
   * guncellenince adres de degisti ve arama sonucunda hicbir zaman
   * oturmadi. Buradaki adresler public/ altindan sabit servis ediliyor,
   * bir daha degismeyecek.
   *
   * `/favicon.ico` ayrica listeleniyor: kok dizindeki bu ad hala pek cok
   * tarayici, besleme okuyucu ve arac tarafindan dogrudan isteniyor -
   * onceden 404 donuyordu. Uc olcuyu birlikte tasiyor (16/32/48), boylece
   * 16px'te tek bir buyuk PNG'nin kucultulmus bulanik hali cikmiyor.
   * Dosyalar scripts/marka-gorselleri.mjs ile uretiliyor.
   */
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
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
    ...MARKA_KARTI,
  },
  /* Kart tipi acikca "buyuk gorsel": varsayilan `summary` kucuk bir
     kare kirpiyor ve 1200x630'luk paylasim gorselinin ortasindan bir
     parca gosteriyor. Gorselin kendisi ayrica yazilmiyor - Next
     src/app/opengraph-image.png dosyasini hem og:image hem twitter:image
     olarak basiyor (bkz. scripts/marka-gorselleri.mjs). */
  twitter: {
    card: "summary_large_image",
    ...MARKA_KARTI,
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
