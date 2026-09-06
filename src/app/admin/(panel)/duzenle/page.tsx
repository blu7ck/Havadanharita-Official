import {
  getLandingDraft,
  listLegendServices,
  MISSING_LANDING_TABLE,
  type LegendService,
} from "@/lib/content/admin-landing";
import type { LandingContent } from "@/data/landing";
import { LandingForm } from "./LandingForm";

export const metadata = { title: "Düzenle" };

export default async function AdminLandingPage() {
  /* Migration calistirilmadan bu sayfa acilirsa cokmek yerine ne
     yapilmasi gerektigini soyluyor - sahalar sayfasiyla ayni desen. */
  let content: LandingContent;
  let services: LegendService[];
  try {
    [content, services] = await Promise.all([getLandingDraft(), listLegendServices()]);
  } catch (e) {
    if (e instanceof Error && e.message === MISSING_LANDING_TABLE) return <MigrationNotice />;
    throw e;
  }

  return <LandingForm initial={content} services={services} />;
}

const MIGRATION_FILE = "supabase/migrations/20260906_acilis_icerigi.sql";

function MigrationNotice() {
  return (
    <>
      <h1 className="font-display text-2xl font-bold text-paper">Açılış sayfası</h1>
      <div className="mt-8 rounded-2xl border border-brand/30 bg-brand/[0.04] p-6">
        <h2 className="font-display text-[1.0625rem] font-semibold text-paper">
          Veritabanı tablosu henüz kurulmamış
        </h2>
        <p className="mt-2 max-w-2xl text-[0.875rem] leading-relaxed text-smoke">
          Açılış metinlerinin tutulduğu tablo oluşturulmadan bu ekran çalışamaz. Supabase
          panelinde <span className="text-mist">SQL Editor &rsaquo; New query</span> açın, proje
          içindeki şu dosyanın tamamını yapıştırıp çalıştırın:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-lg border border-ash/60 bg-black/60 p-3 text-[0.75rem] text-brand">
          {MIGRATION_FILE}
        </pre>
        <p className="mt-3 text-[0.8125rem] leading-relaxed text-steel">
          O ana kadar site çalışmaya devam eder; açılış sayfası koddaki yedek metinleri gösterir.
        </p>
      </div>
    </>
  );
}
