import type { Metadata } from "next";
import { sayfaMeta } from "@/lib/site";
import { PageShell } from "@/components/layout/PageShell";
import { company } from "@/data/company";
import { ConsentReset } from "./ConsentReset";

export const metadata: Metadata = sayfaMeta({
  title: "Çerez Politikası",
  description:
    "Havadan Harita web sitesinde hangi çerezlerin kullanıldığı, ne amaçla kullanıldığı ve tercihinizi nasıl değiştirebileceğiniz.",
  path: "/cerez-politikasi",
});

/**
 * Cerez politikasi.
 *
 * Onay bandinin "Ayrintilar" baglantisi buraya geliyor. Metin somut:
 * hangi cerez, kim yaziyor, ne kadar duruyor. Genel gecer bir sablon
 * yerine sitede GERCEKTEN kullanilan uc seyi anlatiyor - ziyaretcinin
 * dogrulayabilecegi bir liste, uyum tiyatrosu degil.
 */
export default function CookiePolicyPage() {
  return (
    <PageShell
      eyebrow="Çerez Politikası"
      title="Bu sitede hangi çerezler kullanılıyor?"
      lead="Kısa cevap: zorunlu olanlar dışında yalnızca ölçüm çerezi, o da siz kabul ederseniz. Aşağıda tek tek yazılı."
    >
      <div className="mt-12 flex flex-col gap-10">
        <Section title="Zorunlu çerezler">
          <p>
            Sitenin çalışması için gereken çerezler. Onaya bağlı değildir çünkü bunlar
            olmadan ilgili işlev çalışmaz.
          </p>
          <Table
            rows={[
              {
                name: "Yönetim oturumu",
                who: "Supabase (havadanharita.com)",
                why: "Yalnızca /admin panelinde, yöneticinin oturumunu açık tutmak için.",
                life: "Oturum süresi",
              },
              {
                name: "Çerez tercihi",
                who: "Bu site",
                why: "Aşağıdaki kararınızı hatırlamak için. Tarayıcınızın yerel depolamasında durur, sunucuya gönderilmez.",
                life: "Siz silene kadar",
              },
            ]}
          />
        </Section>

        <Section title="Ölçüm çerezleri — onaya bağlı">
          <p>
            Ziyaretçilerin siteyi nasıl kullandığını anlamak için Google Analytics 4
            kullanıyoruz: hangi sayfalar okunuyor, ziyaretçi nereden geliyor, hangi
            cihazla bakıyor.
          </p>
          <p className="text-mist">
            Onay vermezseniz Google&apos;a <span className="text-paper">tek bir istek bile</span>{" "}
            gönderilmez — ölçüm kodu sayfaya hiç yüklenmez. &ldquo;Reddettim ama yine de
            veri gitti&rdquo; durumu oluşmaz.
          </p>
          <Table
            rows={[
              {
                name: "_ga",
                who: "Google Analytics",
                why: "Ziyaretçiyi tekrar eden ziyaretlerde ayırt etmek için.",
                life: "2 yıl",
              },
              {
                name: "_ga_*",
                who: "Google Analytics",
                why: "Oturum durumunu tutar.",
                life: "2 yıl",
              },
            ]}
          />
          <p className="text-[0.8125rem] text-steel">
            Reklam ve kişiselleştirme izinleri kabul edilse de kapalı tutuluyor; bu site
            reklam ölçümü yapmıyor. IP adresi anonimleştirilerek gönderiliyor.
          </p>
        </Section>

        <Section title="Çerez kullanmayan ölçüm">
          <p>
            Sayfa hızını ölçmek için Vercel Speed Insights kullanılıyor. Çerez yazmıyor
            ve kişiyi tanımlayan bir veri toplamıyor, bu yüzden onaya bağlı değil.
            Ölçtüğü şey sayfanın ne kadar hızlı açıldığı — açılış sayfasındaki 3B sahne
            gerçek cihazlarda ne kadar yük getiriyor, onu görmek için.
          </p>
        </Section>

        <Section title="Tercihinizi değiştirme">
          <ConsentReset />
          <p className="text-[0.8125rem] leading-relaxed text-steel">
            Tercih tarayıcı başına saklanır. Başka bir cihazdan veya tarayıcıdan
            girdiğinizde tekrar sorulur. Tarayıcınızın ayarlarından çerezleri tümüyle
            engelleyebilirsiniz; site yine çalışır, yalnızca yönetim paneline giriş
            yapılamaz.
          </p>
        </Section>

        <Section title="Sorularınız için">
          <p>
            Çerezler veya kişisel verileriniz hakkında sorunuz olursa{" "}
            <a
              href={`mailto:${company.email}`}
              data-lidar-target
              className="text-brand underline underline-offset-2 transition-colors hover:text-brand-bright
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {company.email}
            </a>{" "}
            adresine yazabilirsiniz.
          </p>
        </Section>
      </div>
    </PageShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-[1.25rem] font-bold text-paper">{title}</h2>
      <div className="mt-3 flex flex-col gap-3 text-[0.9375rem] leading-relaxed text-smoke">
        {children}
      </div>
    </section>
  );
}

type Row = { name: string; who: string; why: string; life: string };

function Table({ rows }: { rows: Row[] }) {
  return (
    <ul className="mt-2 grid gap-px overflow-hidden rounded-2xl border border-ash/60 bg-ash/60">
      {rows.map((r) => (
        <li key={r.name} className="bg-carbon/70 p-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="telemetry text-brand">{r.name}</span>
            <span className="text-[0.75rem] text-steel">{r.who}</span>
            <span className="ml-auto text-[0.75rem] text-steel">{r.life}</span>
          </div>
          <p className="mt-1.5 text-[0.875rem] leading-relaxed text-mist">{r.why}</p>
        </li>
      ))}
    </ul>
  );
}
