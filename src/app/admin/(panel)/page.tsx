import Link from "next/link";
import { listServicesForAdmin } from "@/lib/content/admin-services";

export const metadata = { title: "Genel bakış" };

/**
 * Panel giris ekrani.
 *
 * Ozet degil KONTROL LISTESI: yayindaki hizmet sayisi degil, "eksik olan
 * ne" gosteriliyor. Medyasi olmayan ve taslakta bekleyen kayitlar one
 * cikiyor - panelin ilk ekraninda ise yarayan bilgi bu.
 */
export default async function AdminHome() {
  const services = await listServicesForAdmin();

  const published = services.filter((s) => s.published);
  const drafts = services.filter((s) => !s.published);
  const missingMedia = published.filter((s) => !s.hasMedia);

  return (
    <>
      <h1 className="font-display text-2xl font-bold text-paper">Genel bakış</h1>
      <p className="mt-2 text-[0.875rem] text-smoke">
        İçerik değişiklikleri kaydedildiği anda siteye yansır.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Yayında" value={published.length} href="/admin/hizmetler" />
        <Stat label="Taslak" value={drafts.length} href="/admin/hizmetler" tone={drafts.length ? "warn" : "calm"} />
        <Stat
          label="Görseli eksik"
          value={missingMedia.length}
          href="/admin/hizmetler"
          tone={missingMedia.length ? "warn" : "calm"}
        />
      </div>

      {missingMedia.length > 0 && (
        <section className="mt-8 rounded-2xl border border-ash/70 bg-carbon/60 p-5">
          <h2 className="font-display text-[0.9375rem] font-semibold text-paper">
            Yayında ama görseli yok
          </h2>
          <p className="mt-1 text-[0.8125rem] text-smoke">
            Bu hizmetler sitede yer tutucu çerçeveyle görünüyor.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {missingMedia.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/admin/hizmetler/${s.id}`}
                  className="inline-flex items-baseline gap-2 rounded-full border border-ash/70 bg-black/40 px-3 py-1.5
                             text-[0.8125rem] text-mist transition-colors hover:border-brand/50 hover:text-paper
                             outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <span className="telemetry text-brand">{s.code}</span>
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Stat({
  label,
  value,
  href,
  tone = "calm",
}: {
  label: string;
  value: number;
  href: string;
  tone?: "calm" | "warn";
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-ash/70 bg-carbon/60 p-5 transition-colors hover:border-brand/40
                 outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <span className="tech-label block text-[0.6875rem]">{label}</span>
      <span
        className={`mt-1.5 block font-display text-3xl font-bold ${
          tone === "warn" && value > 0 ? "text-brand" : "text-paper"
        }`}
      >
        {value}
      </span>
    </Link>
  );
}
