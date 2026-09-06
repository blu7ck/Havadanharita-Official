import type { Metadata } from "next";
import { sayfaMeta } from "@/lib/site";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { contactGraph } from "@/lib/structured-data";
import { ContactForm } from "@/components/contact/ContactForm";
import { company, offices } from "@/data/company";

export const metadata: Metadata = sayfaMeta({
  title: "İletişim",
  description:
    "Havadan haritalama, LiDAR tarama ve 3B modelleme talepleriniz için bize ulaşın. İzmir ve Çanakkale ofisleri, Türkiye geneli saha operasyonu.",
  path: "/iletisim",
});

export default function ContactPage() {
  return (
    <>
      {/* Iki ofis ayri birer ProfessionalService olarak isaretleniyor:
          ad, acik adres, koordinat ve telefon bir arada olunca yerel
          arama ("izmir drone haritalama") bu sayfayi eslestirebiliyor. */}
      <JsonLd data={contactGraph()} />

      <PageShell
        eyebrow="İletişim"
        title={
          <>
            Sahayı anlatın, <span className="text-brand">yöntemi birlikte seçelim.</span>
          </>
        }
        lead="Alanın konumunu, yaklaşık büyüklüğünü ve beklediğiniz çıktıyı iletin; uygun uçuş planını, tahmini süreyi ve doğruluk beklentisini çıkaralım."
      >
        <div className="mt-12 grid gap-12 md:grid-cols-[1fr_18rem]">
          <section>
            <h2 className="tech-label">Teklif formu</h2>
            <ContactForm />
          </section>

          <aside className="md:border-l md:border-ash/60 md:pl-8">
            <h2 className="tech-label">Doğrudan ulaşın</h2>
            <dl className="mt-5 flex flex-col gap-5">
              <div>
                <dt className="text-[0.625rem] font-medium uppercase tracking-[0.14em] text-steel">Telefon</dt>
                <dd className="mt-1">
                  <a
                    href={company.phone.href}
                    data-lidar-target
                    className="text-[0.9375rem] text-mist transition-colors hover:text-brand
                               outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    {company.phone.display}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-[0.625rem] font-medium uppercase tracking-[0.14em] text-steel">E-posta</dt>
                <dd className="mt-1">
                  <a
                    href={`mailto:${company.email}`}
                    data-lidar-target
                    className="text-[0.9375rem] text-mist transition-colors hover:text-brand
                               outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    {company.email}
                  </a>
                </dd>
              </div>
              {offices.map((office) => (
                <div key={office.id}>
                  <dt>
                    <span className="text-[0.625rem] font-bold uppercase tracking-[0.14em] text-brand">
                      {office.city}
                    </span>
                  </dt>
                  <dd className="mt-1 text-[0.875rem] leading-relaxed text-mist">{office.address}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 rounded-xl border border-ash/60 bg-carbon/60 p-4">
              <h3 className="font-display text-[0.875rem] font-semibold text-paper">
                Uçuş öncesi bilmemiz gerekenler
              </h3>
              <ul className="mt-3 flex flex-col gap-2 text-[0.8125rem] leading-relaxed text-smoke">
                <li>Alanın koordinatı veya parsel bilgisi</li>
                <li>Yaklaşık büyüklük (hektar / km)</li>
                <li>İstenen çıktı ve doğruluk</li>
                <li>Varsa teslim tarihi</li>
              </ul>
            </div>
          </aside>
        </div>
      </PageShell>
    </>
  );
}
