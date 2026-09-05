import Link from "next/link";
import { listServicesForAdmin } from "@/lib/content/admin-services";
import { ServiceList } from "./ServiceList";
import { ImportSeed } from "./ImportSeed";

export const metadata = { title: "Hizmetler" };

export default async function AdminServicesPage() {
  const services = await listServicesForAdmin();

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-paper">Hizmetler</h1>
          <p className="mt-2 max-w-xl text-[0.875rem] leading-relaxed text-smoke">
            Buradaki sıralama hem hizmetler sayfasında hem de haritanın altındaki yöntem
            lejantında aynen görünür.
          </p>
        </div>

        <Link
          href="/admin/hizmetler/yeni"
          className="rounded-lg bg-brand px-4 py-2.5 font-display text-[0.75rem] font-bold uppercase
                     tracking-[0.14em] text-void transition-colors hover:bg-brand-bright
                     outline-none focus-visible:ring-2 focus-visible:ring-paper"
        >
          Yeni hizmet
        </Link>
      </div>

      {services.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="mt-8">
          <ServiceList services={services} />
        </div>
      )}
    </>
  );
}

function EmptyState() {
  return (
    <div className="mt-8 rounded-2xl border border-ash/70 bg-carbon/60 p-8 text-center">
      <h2 className="font-display text-[1.0625rem] font-semibold text-paper">Henüz hizmet yok</h2>
      <p className="mx-auto mt-2 max-w-lg text-[0.875rem] leading-relaxed text-smoke">
        Veritabanı boş olduğu sürece site, koddaki içeriği gösteriyor — yani ziyaretçi için
        değişen bir şey yok. Aşağıdaki düğme mevcut on hizmeti veritabanına taşır; ondan sonra
        hepsi buradan düzenlenebilir hale gelir.
      </p>
      <ImportSeed />
    </div>
  );
}
