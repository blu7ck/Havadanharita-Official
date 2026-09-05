import { emptyCity } from "@/lib/content/city-draft";
import { listServiceOptions } from "@/lib/content/admin-cities";
import { requireAdmin } from "@/lib/auth/session";
import { CityForm } from "../CityForm";

export const metadata = { title: "Yeni saha" };

export default async function NewCityPage() {
  await requireAdmin();
  const services = await listServiceOptions();
  return <CityForm initial={emptyCity()} services={services} />;
}
