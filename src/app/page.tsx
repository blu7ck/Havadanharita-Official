import type { Metadata } from "next";
import { SITE_URL, MARKA_KARTI } from "@/lib/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { homeGraph } from "@/lib/structured-data";
import { LandingClient } from "@/components/landing/LandingClient";
import { getServices } from "@/lib/content/services";
import { getCities } from "@/lib/content/cities";
import { getLandingContent } from "@/lib/content/landing";
import { getPartners } from "@/lib/content/partners";

/* Baslik ve aciklama kok layout'tan geliyor; burada yalnizca kanonik
   adres tanimlaniyor. Kok layout'a konamaz: kanonik miras alinan bir
   alan, oraya yazilsa kendi kanonigini tanimlamayan her sayfa ana
   sayfayi isaret ederdi. */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  /* Kart metni MARKA_KARTI'ndan: `openGraph` blogu yazildigi anda kok
     layout'taki baslik dusuyor, dolayisiyla burada tekrar verilmesi
     sart (bkz. lib/site.ts). */
  openGraph: { ...MARKA_KARTI, url: SITE_URL },
};

export default async function Home() {
  const [services, cities, landing, partners] = await Promise.all([
    getServices(),
    getCities(),
    getLandingContent(),
    getPartners(),
  ]);

  return (
    <>
      {/* Kurulus, site ve iki ofis. Sahne bir istemci bileseni ve WebGL
          tuvali; arama motorunun okuyacagi kurumsal bilgi hicbir yerde
          isaretlenmemisti. Buradaki dugumler `@id` tasidigi icin diger
          sayfalardaki ayni kimlikli dugumlerle birlesiyor
          (bkz. lib/structured-data.ts). */}
      <JsonLd data={homeGraph()} />
      <LandingClient services={services} cities={cities} landing={landing} partners={partners} />
    </>
  );
}
