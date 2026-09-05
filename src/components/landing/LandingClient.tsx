"use client";

import dynamic from "next/dynamic";
import { Navbar } from "@/components/nav/Navbar";
import { HeroBeat } from "./HeroBeat";
import { DescentBeat } from "./DescentBeat";
import { ServicesBeat } from "./ServicesBeat";
import { ContactBeat } from "./ContactBeat";
import { FlightHud } from "./FlightHud";
import { LandingScroll } from "@/components/scroll/LandingScroll";
import { ServiceCatalogProvider } from "@/components/services/ServiceCatalog";
import { CityCatalogProvider } from "@/components/map/CityCatalog";
import type { Service } from "@/data/service-types";
import type { City } from "@/data/city-types";

/* WebGL sahnesi sunucuda render edilemez; ayrica ilk boyamayi
   geciktirmemesi icin ayri parca olarak yukleniyor. */
const SceneRoot = dynamic(() => import("@/components/scene/SceneRoot").then((m) => m.SceneRoot), {
  ssr: false,
});

/** Inisin toplam uzunlugu. Kucultmek eforu azaltir, buyutmek akisi yavaslatir. */
const SCROLL_LENGTH_VH = 340;

export function LandingClient({ services, cities }: { services: Service[]; cities: City[] }) {
  return (
    <ServiceCatalogProvider services={services}>
    <CityCatalogProvider cities={cities}>
      <SceneRoot />

      {/* Anlati katmanlari: hepsi ust uste sabit, gorunurlugu scroll belirliyor.
          pointer-events-none katmani birakip yalnizca etkilesimli ogeleri
          acmak, altta duran 3B sehir pinlerinin tiklanabilir kalmasini saglıyor. */}
      <main className="pointer-events-none fixed inset-0 z-10">
        <HeroBeat />
        <DescentBeat />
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
    </CityCatalogProvider>
    </ServiceCatalogProvider>
  );
}
