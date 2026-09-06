import { LandingClient } from "@/components/landing/LandingClient";
import { getServices } from "@/lib/content/services";
import { getCities } from "@/lib/content/cities";
import { getLandingContent } from "@/lib/content/landing";

export default async function Home() {
  const [services, cities, landing] = await Promise.all([
    getServices(),
    getCities(),
    getLandingContent(),
  ]);
  return <LandingClient services={services} cities={cities} landing={landing} />;
}
