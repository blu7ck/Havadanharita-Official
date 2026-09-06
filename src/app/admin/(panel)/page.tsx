import Link from "next/link";
import { listServicesForAdmin } from "@/lib/content/admin-services";
import { listCitiesForAdmin, MISSING_TABLE, type CitySummary } from "@/lib/content/admin-cities";

export const metadata = { title: "Genel bakış" };

/**
 * Panel giris ekrani.
 *
 * Iki bolum, iki kutu: hizmetler (yontem katalogu) ve sahalar (harita
 * uzerindeki isaretler ve altlarindaki isler). Her kutu kendi ekranina
 * gidiyor.
 *
 * "Gorseli eksik" sayaci kaldirildi: medya opsiyonel, eksik olmasi bir
 * hata degil - panelin giris ekraninda uyari gibi durmasinin anlami
 * yoktu. Sahalarin sayilari eklendi; onceden yalnizca hizmetler
 * sayiliyordu, oysa yayin durumu asil sahalarda degisiyor.
 */
export default async function AdminHome() {
  const services = await listServicesForAdmin();

  /* Saha tablosu yoksa (migration calistirilmamis) giris ekrani cokmemeli;
     o kutu yerine kurulum notu gosteriliyor. */
  let cities: CitySummary[] | null = null;
  try {
    cities = await listCitiesForAdmin();
  } catch (e) {
    if (!(e instanceof Error && e.message === MISSING_TABLE)) throw e;
  }

  const servicesPublished = services.filter((s) => s.published).length;
  const servicesDraft = services.length - servicesPublished;

  const citiesPublished = cities?.filter((c) => c.published).length ?? 0;
  const citiesDraft = (cities?.length ?? 0) - citiesPublished;
  const projectCount = cities?.reduce((n, c) => n + c.projectCount, 0) ?? 0;

  return (
    <>
      <h1 className="font-display text-2xl font-bold text-paper">Genel bakış</h1>
      <p className="mt-2 text-[0.875rem] text-smoke">
        İçerik değişiklikleri kaydedildiği anda siteye yansır.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Panel
          href="/admin/hizmetler"
          title="Hizmetler"
          note="Haritanın altındaki yöntem lejantı ve hizmet sayfaları"
          stats={[
            { label: "Yayında", value: servicesPublished },
            { label: "Taslak", value: servicesDraft, warn: true },
          ]}
        />

        {cities === null ? (
          <div className="rounded-2xl border border-brand/30 bg-brand/[0.04] p-5">
            <span className="tech-label block text-[0.6875rem]">Sahalar</span>
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-smoke">
              Tablolar henüz kurulmamış. Kurulum adımı için Sahalar ekranını açın.
            </p>
          </div>
        ) : (
          <Panel
            href="/admin/sahalar"
            title="Sahalar"
            note={`Haritadaki işaretler · toplam ${projectCount} iş`}
            stats={[
              { label: "Yayında", value: citiesPublished },
              { label: "Taslak", value: citiesDraft, warn: true },
            ]}
          />
        )}
      </div>
    </>
  );
}

function Panel({
  href,
  title,
  note,
  stats,
}: {
  href: string;
  title: string;
  note: string;
  stats: { label: string; value: number; warn?: boolean }[];
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-ash/70 bg-carbon/60 p-5 transition-colors hover:border-brand/40
                 outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <span className="tech-label block text-[0.6875rem]">{title}</span>

      <div className="mt-3 flex items-end gap-8">
        {stats.map((s) => (
          <span key={s.label} className="flex flex-col">
            <span
              className={`font-display text-3xl font-bold leading-none ${
                s.warn && s.value > 0 ? "text-brand" : "text-paper"
              }`}
            >
              {s.value}
            </span>
            <span className="mt-1.5 text-[0.75rem] text-smoke">{s.label}</span>
          </span>
        ))}
      </div>

      <p className="mt-4 text-[0.75rem] leading-relaxed text-steel">{note}</p>
    </Link>
  );
}
