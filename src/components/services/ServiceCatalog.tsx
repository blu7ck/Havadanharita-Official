"use client";

import { createContext, useContext } from "react";
import type { Service } from "@/data/service-types";

/**
 * Hizmet katalogunun istemci tarafina tasinmasi.
 *
 * Acilis sayfasi bastan sona istemci bileseni (WebGL sahnesi, scroll
 * surucusu, anlati katmanlari) - kendisi veri cekemez. Katalog sunucuda
 * bir kez okunuyor (lib/content/services.ts) ve buradan agaca dagitiliyor.
 * Alternatifi her bilesende statik `import { services }` tutmakti; o
 * durumda panelden yapilan degisiklik acilis sayfasina hic yansimazdi.
 */
const CatalogContext = createContext<Service[]>([]);

export function ServiceCatalogProvider({
  services,
  children,
}: {
  services: Service[];
  children: React.ReactNode;
}) {
  return <CatalogContext.Provider value={services}>{children}</CatalogContext.Provider>;
}

export function useServiceCatalog() {
  return useContext(CatalogContext);
}
