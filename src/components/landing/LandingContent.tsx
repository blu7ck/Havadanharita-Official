"use client";

import { createContext, useContext } from "react";
import { LANDING_DEFAULTS, type LandingContent } from "@/data/landing";

/**
 * Acilis sayfasi metinlerinin istemci tarafina tasinmasi.
 *
 * ServiceCatalog / CityCatalog ile ayni gerekce: sahne bastan sona
 * istemci bileseni (WebGL, scroll surucusu, anlati katmanlari) ve kendisi
 * veri cekemiyor. Metinler sunucuda bir kez okunuyor
 * (lib/content/landing.ts), buradan agaca dagitiliyor.
 *
 * Varsayilan deger LANDING_DEFAULTS: saglayici olmadan render edilen bir
 * bilesen (test, izole kullanim) bos metinlerle degil koddaki metinlerle
 * geliyor.
 */
const LandingContext = createContext<LandingContent>(LANDING_DEFAULTS);

export function LandingContentProvider({
  content,
  children,
}: {
  content: LandingContent;
  children: React.ReactNode;
}) {
  return <LandingContext.Provider value={content}>{children}</LandingContext.Provider>;
}

export function useLandingContent() {
  return useContext(LandingContext);
}
