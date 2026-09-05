"use client";

import { createContext, useContext } from "react";
import type { City } from "@/data/city-types";

/**
 * Saha katalogunun istemci tarafina tasinmasi.
 *
 * ServiceCatalog ile ayni gerekce: acilis sayfasi bastan sona istemci
 * bileseni, kendisi veri cekemiyor. Sahalar sunucuda bir kez okunuyor
 * (lib/content/cities.ts) ve buradan hem harita isaretlerine hem de
 * acilan karta dagitiliyor.
 */
const CityCatalogContext = createContext<City[]>([]);

export function CityCatalogProvider({
  cities,
  children,
}: {
  cities: City[];
  children: React.ReactNode;
}) {
  return <CityCatalogContext.Provider value={cities}>{children}</CityCatalogContext.Provider>;
}

export function useCityCatalog() {
  return useContext(CityCatalogContext);
}
