import Link from "next/link";
import { listCitiesForAdmin, MISSING_TABLE, type CitySummary } from "@/lib/content/admin-cities";
import { CityList } from "./CityList";
import { ImportSeedCities } from "./ImportSeedCities";

export const metadata = { title: "Sahalar" };

export default async function AdminCitiesPage() {
  /* Migration calistirilmadan bu sayfa acilirsa cokmek yerine ne
     yapilmasi gerektigini soyluyor. */
  let cities: CitySummary[];
  try {
    cities = await listCitiesForAdmin();
  } catch (e) {
    if (e instanceof Error && e.message === MISSING_TABLE) return <MigrationNotice />;
    throw e;
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-paper">Sahalar</h1>
          <p className="mt-2 max-w-xl text-[0.875rem] leading-relaxed text-smoke">
            Ana sayfadaki Türkiye haritasında görünen işaretler ve tıklandığında açılan kartın
            içeriği. Her sahanın altında yapılan işler, kurum bilgisi ve isteğe bağlı görsel var.
          </p>
        </div>

        <Link
          href="/admin/sahalar/yeni"
          className="rounded-lg bg-brand px-4 py-2.5 font-display text-[0.75rem] font-bold uppercase
                     tracking-[0.14em] text-void transition-colors hover:bg-brand-bright
                     outline-none focus-visible:ring-2 focus-visible:ring-paper"
        >
          Yeni saha
        </Link>
      </div>

      {cities.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-ash/70 bg-carbon/60 p-8 text-center">
          <h2 className="font-display text-[1.0625rem] font-semibold text-paper">Henüz saha yok</h2>
          <p className="mx-auto mt-2 max-w-lg text-[0.875rem] leading-relaxed text-smoke">
            Veritabanı boş olduğu sürece harita, koddaki yer tutucu kayıtları gösteriyor. Aşağıdaki
            düğme onları veritabanına taşır; ondan sonra hepsi buradan düzenlenebilir — ve gerçek
            iş kayıtlarıyla değiştirilebilir.
          </p>
          <ImportSeedCities />
        </div>
      ) : (
        <div className="mt-8">
          <CityList cities={cities} />
        </div>
      )}
    </>
  );
}

const MIGRATION_FILE = "supabase/migrations/20260905_saha_projeleri.sql";

function MigrationNotice() {
  return (
    <>
      <h1 className="font-display text-2xl font-bold text-paper">Sahalar</h1>
      <div className="mt-8 rounded-2xl border border-brand/30 bg-brand/[0.04] p-6">
        <h2 className="font-display text-[1.0625rem] font-semibold text-paper">
          Veritabanı tabloları henüz kurulmamış
        </h2>
        <p className="mt-2 max-w-2xl text-[0.875rem] leading-relaxed text-smoke">
          Saha ve proje tabloları oluşturulmadan bu ekran çalışamaz. Supabase panelinde{" "}
          <span className="text-mist">SQL Editor &rsaquo; New query</span> açın, proje içindeki
          şu dosyanın tamamını yapıştırıp çalıştırın:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-lg border border-ash/60 bg-black/60 p-3 text-[0.75rem] text-brand">
          {MIGRATION_FILE}
        </pre>
        <p className="mt-3 text-[0.8125rem] leading-relaxed text-steel">
          O ana kadar site çalışmaya devam eder; harita, koddaki yedek kayıtları gösterir.
        </p>
      </div>
    </>
  );
}
