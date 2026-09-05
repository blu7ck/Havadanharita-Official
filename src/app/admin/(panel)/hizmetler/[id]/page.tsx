import { notFound } from "next/navigation";
import { getServiceDraft } from "@/lib/content/admin-services";
import { ServiceForm } from "../ServiceForm";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const draft = await getServiceDraft(id);
  return { title: draft?.title ?? "Hizmet" };
}

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const draft = await getServiceDraft(id);
  if (!draft) notFound();

  /* key: farkli bir hizmete gecildiginde form durumu sifirlansin.
     Aksi halde React ayni bileseni yeniden kullanip onceki kaydin
     metinlerini ekranda birakiyor. */
  return <ServiceForm key={draft.id} initial={draft} />;
}
