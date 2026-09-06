import { listTalepler, MISSING_TALEP_TABLE, type Talep } from "@/lib/content/admin-talepler";
import { TalepList } from "./TalepList";

export const metadata = { title: "Talepler" };

/* Talepler onbellege alinmiyor: panel her acilista taze okuyor.
   Icerik sayfalarindan farki bu - orada amac statik kalmak, burada
   amac az once gelen talebi gormek. */
export const dynamic = "force-dynamic";

export default async function AdminTaleplerPage() {
  let talepler: Talep[];
  try {
    talepler = await listTalepler();
  } catch (e) {
    if (e instanceof Error && e.message === MISSING_TALEP_TABLE) return <MigrationNotice />;
    throw e;
  }

  return (
    <>
      <h1 className="font-display text-2xl font-bold text-paper">Talepler</h1>

      {talepler.length === 0 ? (
        <>
          <p className="mt-2 max-w-xl text-[0.875rem] leading-relaxed text-smoke">
            İletişim formundan gelen teklif talepleri burada listelenir.
          </p>
          <div className="mt-8 rounded-2xl border border-ash/70 bg-carbon/60 p-8 text-center">
            <h2 className="font-display text-[1.0625rem] font-semibold text-paper">
              Henüz talep yok
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-[0.875rem] leading-relaxed text-smoke">
              /iletisim sayfasındaki form dolduruldukça talepler buraya düşer ve aynı anda
              e-posta bildirimi gider.
            </p>
          </div>
        </>
      ) : (
        <TalepList talepler={talepler} />
      )}
    </>
  );
}

const MIGRATION_FILE = "supabase/migrations/20260906_talepler.sql";

function MigrationNotice() {
  return (
    <>
      <h1 className="font-display text-2xl font-bold text-paper">Talepler</h1>
      <div className="mt-8 rounded-2xl border border-brand/30 bg-brand/[0.04] p-6">
        <h2 className="font-display text-[1.0625rem] font-semibold text-paper">
          Veritabanı tablosu henüz kurulmamış
        </h2>
        <p className="mt-2 max-w-2xl text-[0.875rem] leading-relaxed text-smoke">
          Talep tablosu oluşturulmadan bu ekran çalışamaz ve iletişim formu da kayıt
          yapamaz. Supabase panelinde{" "}
          <span className="text-mist">SQL Editor &rsaquo; New query</span> açın, proje
          içindeki şu dosyanın tamamını yapıştırıp çalıştırın:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-lg border border-ash/60 bg-black/60 p-3 text-[0.75rem] text-brand">
          {MIGRATION_FILE}
        </pre>
      </div>
    </>
  );
}
