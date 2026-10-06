import { getServices } from "@/lib/content/services";
import { getRoutableProjects } from "@/lib/content/projects";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import { company, offices } from "@/data/company";
import { getPartners } from "@/lib/content/partners";

/**
 * /llms.txt — uretken arama motorlari ve dil modelleri icin site haritasi.
 *
 * Sitemap.xml tarayiciya "hangi URL'ler var" der; llms.txt ise "bu site ne
 * anlatiyor, hangi sayfa neyi cevapliyor" der. Bir model siteyi
 * alintilarken sayfayi bastan sona okumak yerine buradan hangi sayfaya
 * gitmesi gerektigini secebiliyor.
 *
 * Icerik KATALOGDAN uretiliyor, elle yazilmiyor: panelden yeni bir hizmet
 * veya proje eklendiginde burasi kendiliginden guncelleniyor. Elle yazilan
 * bir dosya birkac ay icinde gercekle ortusmez hale gelirdi.
 *
 * Bicim llmstxt.org onerisini takip ediyor: H1 baslik, tek paragraf ozet,
 * ardindan bolumler halinde "[baslik](adres): aciklama" satirlari.
 */
/* Sitemap gibi statik uretiliyor; her istekte sunucuya gitmesi gereksiz.
   Panelden icerik degistiginde sunucu eylemleri bu yolu da tazeliyor
   (bkz. admin .../actions.ts icindeki revalidatePath cagrilari). */
export const dynamic = "force-static";

export async function GET() {
  const [services, projects, partners] = await Promise.all([
    getServices(),
    getRoutableProjects(),
    getPartners(),
  ]);

  const lines: string[] = [];

  lines.push("# Havadan Harita");
  lines.push("");
  lines.push(
    "> İnsansız hava araçlarıyla yüksek hassasiyetli haritalama ve coğrafi veri üretimi: " +
      "hava LiDAR, yersel lazer tarama, fotogrametri, halihazır harita üretimi, batimetri, " +
      "dijital ikiz/BIM, CBS veri üretimi ve coğrafi analizler. " +
      `${offices.map((o) => o.city).join(" ve ")} ofisleri; Türkiye geneli saha operasyonu.`
  );
  lines.push("");
  lines.push(
    "Bu site bir hizmet katalogu ve iş örnekleri arşividir. Her yöntemin kendi sayfası " +
      "vardır; sayfalar tanım, süreç adımları, tipik kullanım alanları, teknik değerler ve " +
      "sık sorulan sorular bölümlerinden oluşur. Teknik değerler sektörde kabul gören tipik " +
      "aralıklardır ve bir işin teklifinde saha koşullarına göre netleşir."
  );
  lines.push("");

  lines.push("## Hizmetler");
  lines.push("");
  for (const s of services) {
    lines.push(`- [${s.title}](${SITE_URL}/hizmetler/${s.slug}): ${s.summary}`);
  }
  lines.push("");

  if (projects.length > 0) {
    lines.push("## Örnek projeler");
    lines.push("");
    for (const p of projects) {
      /* Kurum adi listeye DAHIL: "hangi belediyelerle calismislar"
         sorusunun cevabi burada olmazsa modelin her proje sayfasini
         ayri ayri acmasi gerekiyor. */
      const bits = [
        p.city.name,
        p.client || null,
        p.year !== null ? String(p.year) : null,
        p.area || null,
      ]
        .filter(Boolean)
        .join(" · ");
      const summary = p.summary || `${p.city.name} bölgesinde yürütülen çalışma.`;
      lines.push(`- [${p.title}](${SITE_URL}/projeler/${p.slug}): ${bits} — ${summary}`);
    }
    lines.push("");
  }

  lines.push("## Kurumsal");
  lines.push("");
  lines.push(`- [Hizmetlerin tamamı](${absoluteUrl("/hizmetler")}): Yöntem kataloğunun tümü, tek sayfada.`);
  lines.push(
    `- [Örnek projeler](${absoluteUrl("/projeler")}): Yönteme ve şehre göre filtrelenebilir iş listesi. Bir bölümünün verisi tarayıcıdan doğrudan incelenebiliyor.`
  );
  lines.push(`- [Referanslar](${absoluteUrl("/referanslar")}): Birlikte çalışılan kurumlar.`);
  lines.push(`- [İletişim](${absoluteUrl("/iletisim")}): ${company.email} · ${company.phone.display}`);
  lines.push(`- [Çerez politikası](${absoluteUrl("/cerez-politikasi")}): Sitede kullanılan çerezler.`);
  lines.push("");

  /* Is ortakligi: uretken arama motorlarinin alinti yapabilecegi bicimde,
     tek cumlelik ve dogrulanabilir. Verinin nasil goruntulendigi
     ziyaretcinin sordugu ilk sorulardan biri ve cevabi bir urun adi. */
  for (const p of partners) {
    if (!p.product) continue;
    lines.push("## İş ortaklığı");
    lines.push("");
    lines.push(`- **${p.name}** (${p.website}): ${p.role}`);
    lines.push(`- **${p.product.name}** (${p.product.url}): ${p.product.description}`);
    lines.push(
      `- Havadan Harita'nın ürettiği ortofoto, nokta bulutu ve üç boyutlu modeller ${p.product.name} üzerinden tarayıcıdan görüntülenebiliyor; kurulum, lisans veya indirme gerekmiyor. Proje sayfalarının bir bölümünde görüntüleyici doğrudan gömülüdür.`
    );
    lines.push("");
    break;
  }

  lines.push("## Notlar");
  lines.push("");
  lines.push(
    `- Kanonik alan adı ${SITE_URL} — apex (havadanharita.com) buraya yönlendirir.`
  );
  lines.push(
    "- Hizmet sayfaları Service ve FAQPage, proje sayfaları CreativeWork yapılandırılmış verisi taşır."
  );
  lines.push("- /admin yönetim panelidir, taranmaya kapalıdır.");
  lines.push("");

  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
