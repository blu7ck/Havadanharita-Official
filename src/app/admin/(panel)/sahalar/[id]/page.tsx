import { notFound } from "next/navigation";
import { getCityDraft, listServiceOptions } from "@/lib/content/admin-cities";
import { CityForm } from "../CityForm";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const draft = await getCityDraft(id);
  return { title: draft?.name ?? "Saha" };
}

export default async function EditCityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [draft, services] = await Promise.all([getCityDraft(id), listServiceOptions()]);
  if (!draft) notFound();

  /* key: baska bir sahaya gecildiginde form durumu sifirlansin. */
  return <CityForm key={draft.id} initial={draft} services={services} />;
}
