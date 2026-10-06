"use client";

import dynamic from "next/dynamic";
import { Navbar } from "@/components/nav/Navbar";
import { HeroBeat } from "./HeroBeat";
import { ServicesBeat } from "./ServicesBeat";
import { ContactBeat } from "./ContactBeat";
import { FlightHud } from "./FlightHud";
import { MobileHome } from "./MobileHome";
import { LandingScroll } from "@/components/scroll/LandingScroll";
import { ServiceCatalogProvider } from "@/components/services/ServiceCatalog";
import { CityCatalogProvider } from "@/components/map/CityCatalog";
import { LandingContentProvider } from "./LandingContent";
import { useMediaQuery, CINEMATIC_QUERY } from "@/lib/use-media-query";
import type { Service } from "@/data/service-types";
import type { City } from "@/data/city-types";
import type { LandingContent } from "@/data/landing";
import type { Partner } from "@/data/partners";

/* WebGL sahnesi sunucuda render edilemez; ayrica ilk boyamayi
   geciktirmemesi icin ayri parca olarak yukleniyor. */
const SceneRoot = dynamic(() => import("@/components/scene/SceneRoot").then((m) => m.SceneRoot), {
  ssr: false,
});

/** Inisin toplam uzunlugu. Kucultmek eforu azaltir, buyutmek akisi yavaslatir. */
const SCROLL_LENGTH_VH = 340;

/**
 * Acilis sayfasinin iki surumu.
 *
 * Buyuk ekranlarda sinematik inis, kucuk ekranlarda duz kurumsal sayfa
 * (bkz. MobileHome). Ayrim CSS ile degil MONTAJ ile yapiliyor: WebGL
 * sahnesi, Lenis scroll surucusu ve HUD telefonda hic yuklenmiyor - CSS
 * ile gizlemek her seyi indirip sonra saklamak olurdu.
 *
 * `useMediaQuery` sunucuda `false` donuyor, dolayisiyla STATIK HTML'e
 * mobil surum basiliyor. Bu bilincli: arama motorlari mobil oncelikli
 * tarama yapiyor ve sinematik surumun icerigi zaten ilk boyamada gorunmez
 * (katmanlar opacity 0 ile basiliyor, gorunurlugu scroll belirliyor) -
 * yani masaustunde kaybedilen bir sey yok.
 *
 * Iki surum ayni metinleri kullaniyor; saglayicilar bu yuzden disarida.
 */
export function LandingClient({
  services,
  cities,
  landing,
  partners,
}: {
  services: Service[];
  cities: City[];
  /* Sahnedeki butun metinler panelden yonetiliyor (bkz.
     app/admin/(panel)/duzenle). Bilesenlerde sabit metin birakmak,
     paneli yariya kadar calisan bir ozellik haline getirirdi. */
  landing: LandingContent;
  partners: Partner[];
}) {
  const cinematic = useMediaQuery(CINEMATIC_QUERY);

  return (
    <LandingContentProvider content={landing}>
      <ServiceCatalogProvider services={services}>
        <CityCatalogProvider cities={cities}>
          {cinematic ? <CinematicLanding partners={partners} /> : <MobileHome partners={partners} />}
        </CityCatalogProvider>
      </ServiceCatalogProvider>
    </LandingContentProvider>
  );
}

function CinematicLanding({ partners }: { partners: Partner[] }) {
  return (
    <>
      <SceneRoot />

      {/* Anlati katmanlari: hepsi ust uste sabit, gorunurlugu scroll belirliyor.
          pointer-events-none katmani birakip yalnizca etkilesimli ogeleri
          acmak, altta duran 3B sehir pinlerinin tiklanabilir kalmasini saglıyor. */}
      {/* Alcalma araligi (BEATS.descent) bilincli olarak BOS: bulutlarin
          arasindan gecerken ekranda metin yok, yalnizca sahne. Iki anlati
          arasindaki nefes orasi. */}
      <main className="pointer-events-none fixed inset-0 z-10">
        <HeroBeat partners={partners} />
        <ServicesBeat />
        <ContactBeat />
      </main>

      <Navbar variant="cinematic" />
      <FlightHud />

      <LandingScroll />

      {/* Inisin mesafesi.
          Kisa tutuluyor: dort sahne birkac rahat kaydirma hareketiyle
          geziliyor ama hareket surekli kaliyor - sahneler arasi ani atlama
          denendiginde inisin etkileyiciligi kayboluyordu. */}
      <div style={{ height: `${SCROLL_LENGTH_VH}svh` }} aria-hidden="true" />
    </>
  );
}
