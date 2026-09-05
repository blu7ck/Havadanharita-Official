import { LandingClient } from "@/components/landing/LandingClient";
import { getServices } from "@/lib/content/services";

export default async function Home() {
  const services = await getServices();
  return <LandingClient services={services} />;
}
