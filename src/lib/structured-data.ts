import { SITE_URL, absoluteUrl } from "@/lib/site";
import { company, offices } from "@/data/company";

/**
 * schema.org dugumleri - TEK KAYNAK.
 *
 * Kurulus bilgisi birden fazla sayfada isaretleniyor (ana sayfa, iletisim,
 * her hizmet sayfasi "provider" olarak). Her birinde ayri ayri yazilsa
 * biri guncellendiginde otekiler bayatlar ve arama motoru ayni firma icin
 * celisen iki tanim gorurdu.
 *
 * `@id` bunun icin kritik: ayni kimlige sahip dugumleri arama motoru TEK
 * VARLIK olarak birlestiriyor. Bu yuzden kurulus her yerde
 * `<site>/#organization` kimligiyle geciyor; hizmet sayfalari da tam
 * tanimi tekrar etmek yerine bu kimlige referans veriyor.
 */

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Kurulusa referans - tam tanimi tekrar etmeden. */
export const orgRef = { "@id": ORG_ID };

/**
 * Kurulus.
 *
 * Vergi dairesi, T.C./VKN ve yetkili kisi adi BILINCLI OLARAK YOK -
 * data/company.ts'teki karar burada da gecerli. schema.org bunlar icin
 * alan sunuyor (taxID, vatID) ama tanitim sitesinde yayimlamak gereksiz
 * bir ifsa.
 */
export function organizationNode() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: "Havadan Harita",
    legalName: company.legalName,
    url: SITE_URL,
    logo: absoluteUrl("/icon.png"),
    image: absoluteUrl("/opengraph-image.png"),
    email: company.email,
    telephone: company.phone.display,
    /* Dogrulanabilir baska bir profil: arama motoru varligi bu profille
       eslestirebiliyor. */
    sameAs: [company.linkedin, company.instagram],
    areaServed: { "@type": "Country", name: "Türkiye" },
    address: offices.map((o) => ({
      "@type": "PostalAddress",
      streetAddress: o.address,
      addressLocality: o.city,
      addressCountry: "TR",
    })),
    location: offices.map((o) => ({ "@id": `${SITE_URL}/#ofis-${o.id}` })),
  };
}

/** Site dugumu: arama motoruna "bu adres bir site, sahibi su kurulus" der. */
export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: "Havadan Harita",
    inLanguage: "tr-TR",
    publisher: orgRef,
  };
}

/**
 * Ofisler - her biri ayri bir `LocalBusiness`.
 *
 * Yerel aramanin ("izmir drone haritalama") dayandigi isaret bu: ad,
 * acik adres, koordinat ve telefon bir arada. Kurulus dugumu bunlara
 * `location` ile baglaniyor, ofisler de `parentOrganization` ile geri.
 *
 * `ProfessionalService` secildi: LocalBusiness'in muhendislik/olcum
 * hizmeti veren isletmeler icin dogru alt turu. Magaza degil, hizmet
 * veren bir ofis.
 */
export function officeNodes() {
  return offices.map((o) => ({
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#ofis-${o.id}`,
    name: `Havadan Harita — ${o.city}`,
    parentOrganization: orgRef,
    url: absoluteUrl("/iletisim"),
    image: absoluteUrl("/opengraph-image.png"),
    email: company.email,
    telephone: company.phone.display,
    address: {
      "@type": "PostalAddress",
      streetAddress: o.address,
      addressLocality: o.city,
      addressCountry: "TR",
    },
    geo: { "@type": "GeoCoordinates", latitude: o.lat, longitude: o.lon },
    areaServed: { "@type": "Country", name: "Türkiye" },
  }));
}

/** Ana sayfa: kurulus + site. */
export function homeGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [organizationNode(), websiteNode(), ...officeNodes()],
  };
}

/** Iletisim sayfasi: sayfa turu + ofisler. */
export function contactGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": `${absoluteUrl("/iletisim")}#page`,
        url: absoluteUrl("/iletisim"),
        name: "İletişim",
        inLanguage: "tr-TR",
        isPartOf: { "@id": WEBSITE_ID },
        about: orgRef,
      },
      organizationNode(),
      ...officeNodes(),
    ],
  };
}

/**
 * Is ortagi ve urunu.
 *
 * Iki dugum: ortagin kendisi (`Organization`) ve isbirliginde kullanilan
 * urun (`SoftwareApplication`). Urunun `publisher`i ortaga baglaniyor,
 * boylece arama motoru "bu yazilimi su firma yapiyor, Havadan Harita da
 * onu kullaniyor" iliskisini kuruyor.
 *
 * `sameAs` ortagin kendi adresi: varligi dogru siteyle eslestiriyor.
 * Uydurma bir baglanti degil - gercekten calisilan bir firma ve
 * /referanslar sayfasinda ayrica aciklaniyor.
 */
export function partnerNodes(p: {
  id: string;
  name: string;
  website?: string;
  role: string;
  product?: { name: string; url: string; description: string };
}) {
  const ortakId = `${SITE_URL}/#ortak-${p.id}`;
  const dugumler: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": ortakId,
      name: p.name,
      description: p.role,
      ...(p.website ? { url: p.website, sameAs: [p.website] } : {}),
    },
  ];

  if (p.product) {
    dugumler.push({
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#urun-${p.id}`,
      name: p.product.name,
      description: p.product.description,
      url: p.product.url,
      sameAs: [p.product.url],
      applicationCategory: "BusinessApplication",
      /* Tarayicidan calisiyor; kurulum gerektirmemesi urunun tanimlayici
         ozelligi ve ziyaretcinin sordugu ilk sey. */
      operatingSystem: "Web",
      publisher: { "@id": ortakId },
    });
  }

  return dugumler;
}

/**
 * Liste sayfalari icin `ItemList`.
 *
 * Sayfadaki baglantilarin bir SIRALI KOLEKSIYON oldugunu soyluyor.
 * Arama motoru zaten baglantilari goruyor; buradaki kazanc, listenin
 * gezinti menusu degil icerik oldugunun acikca belirtilmesi.
 */
export function itemListGraph({
  id,
  name,
  items,
}: {
  /** Sayfanin adresi, "/" ile baslar */
  id: string;
  name: string;
  items: { url: string; name: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${absoluteUrl(id)}#liste`,
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absoluteUrl(it.url),
      name: it.name,
    })),
  };
}
