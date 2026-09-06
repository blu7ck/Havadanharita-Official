import type { Metadata } from "next";
import { LandingClient } from "@/components/landing/LandingClient";
import { getServices } from "@/lib/content/services";
import { getCities } from "@/lib/content/cities";
import { getLandingContent } from "@/lib/content/landing";

/* Baslik ve aciklama kok layout'tan geliyor; burada yalnizca kanonik
   adres tanimlaniyor. Kok layout'a konamaz: kanonik miras alinan bir
   alan, oraya yazilsa kendi kanonigini tanimlamayan her sayfa ana
   sayfayi isaret ederdi. */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [services, cities, landing] = await Promise.all([
    getServices(),
    getCities(),
    getLandingContent(),
  ]);
  return <LandingClient services={services} cities={cities} landing={landing} />;
}
