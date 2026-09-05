import { LandingClient } from "@/components/landing/LandingClient";
import { getServices } from "@/lib/content/services";
import { getCities } from "@/lib/content/cities";

export default async function Home() {
  const [services, cities] = await Promise.all([getServices(), getCities()]);
  return <LandingClient services={services} cities={cities} />;
}
