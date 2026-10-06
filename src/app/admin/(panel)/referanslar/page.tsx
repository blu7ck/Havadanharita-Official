import { listPartnersForAdmin, MISSING_PARTNERS_TABLE } from "@/lib/content/admin-partners";
import { PartnerManager } from "./PartnerManager";

export const metadata = { title: "Referanslar" };

export default async function AdminPartnersPage() {
  try {
    const partners = await listPartnersForAdmin();
    return (
      <>
        <h1 className="font-display text-2xl font-bold text-paper">Referanslar</h1>
        <p className="mt-2 max-w-2xl text-[0.875rem] leading-relaxed text-smoke">
          Yayındaki kurumlar referanslar sayfasında görünür. Ana sayfa seçeneği, logonun açılış
          şeridinde gösterilmesini belirler.
        </p>
        <PartnerManager initial={partners} />
      </>
    );
  } catch (error) {
    if (error instanceof Error && error.message === MISSING_PARTNERS_TABLE)
      return <MigrationNotice />;
    throw error;
  }
}

function MigrationNotice() {
  return (
    <>
      <h1 className="font-display text-2xl font-bold text-paper">Referanslar</h1>
      <div className="mt-8 rounded-2xl border border-brand/30 bg-brand/[0.04] p-6">
        <h2 className="font-display text-[1.0625rem] font-semibold text-paper">
          Referans tablosu henüz kurulmamış
        </h2>
        <p className="mt-2 max-w-2xl text-[0.875rem] leading-relaxed text-smoke">
          Supabase SQL Editor&apos;da proje içindeki şu migration dosyasını çalıştırın:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-lg border border-ash/60 bg-black/60 p-3 text-[0.75rem] text-brand">
          supabase/migrations/20261006_referanslar.sql
        </pre>
      </div>
    </>
  );
}
