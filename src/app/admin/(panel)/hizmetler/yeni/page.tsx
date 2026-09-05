import { emptyDraft } from "@/lib/content/admin-services";
import { requireAdmin } from "@/lib/auth/session";
import { ServiceForm } from "../ServiceForm";

export const metadata = { title: "Yeni hizmet" };

/**
 * Yeni hizmet formu.
 *
 * Kayit veritabaninda ancak "Kaydet"e basildiginda olusuyor - once bos
 * satir acip sonra doldurmak, vazgecilen her denemede oksuz bir taslak
 * birakirdi.
 *
 * Bu rota `[id]`den once eslesiyor (statik segment onceliklidir), yani
 * "yeni" bir kimlik olarak yorumlanmiyor.
 */
export default async function NewServicePage() {
  await requireAdmin();
  return <ServiceForm initial={emptyDraft()} />;
}
