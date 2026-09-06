/**
 * Acilis sayfasinin metinleri.
 *
 * Buradaki degerler hem YEDEK hem de panele ilk aktarimin kaynagi:
 * Supabase erisilemezse ya da `landing_content` satiri henuz yoksa site
 * bu metinlerle calisiyor. Panelden kaydedildikten sonra veritabani
 * kazaniyor.
 *
 * Sahnedeki metinlerin tamami burada toplandi - onceden her biri kendi
 * bileseninin icinde sabitti ve degistirmek icin kod duzenlemek
 * gerekiyordu.
 */

export type LandingStep = {
  /** 24x24 viewBox icinde SVG path (bkz. data/service-icons.ts) */
  icon: string;
  title: string;
  body: string;
};

export type LandingContent = {
  /* --- Acilis bandi --- */
  heroEyebrow: string;
  heroSteps: LandingStep[];
  /** CartaX cumlesi; basindaki wordmark bilesende duruyor */
  partnerNote: string;
  partnerLinkLabel: string;

  /* --- Harita sahnesi --- */
  mapEyebrow: string;
  mapHeading: string;
  /** {sehir} ve {is} yer tutuculari gercek sayilarla degistiriliyor */
  mapHint: string;
  legendTitle: string;
  legendNote: string;
  legendLinkLabel: string;

  /* --- Kapanis / hakkimizda --- */
  aboutEyebrow: string;
  aboutHeading: string;
  /** Basligin marka sarisiyla vurgulanan ikinci yarisi */
  aboutHeadingAccent: string;
  aboutBody: string;
};

export const LANDING_DEFAULTS: LandingContent = {
  heroEyebrow: "Profesyonel Haritalama ve Yazılım Hizmetleri",

  heroSteps: [
    {
      icon: "M12 3.2l4.2 5.6h-8.4z M9.9 10.6L7 17.4 M14.1 10.6L17 17.4 M4.5 18.4h15 M8 18.4v2.4 M16 18.4v2.4",
      title: "Uçuş ve saha",
      body: "Uçuş planı, yer kontrol noktası ve saha ölçümü — izin süreçleri dahil.",
    },
    {
      icon: "M12 2.5v3.5 M12 18v3.5 M2.5 12h3.5 M18 12h3.5 M12 7.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9 M12 11.2a.8 .8 0 100 1.6 .8 .8 0 000-1.6",
      title: "İşleme ve doğruluk",
      body: "Dengeleme, sınıflandırma ve doğruluk raporu; ölçülebilir hata bütçesi.",
    },
    {
      icon: "M12 3l8.5 4.6-8.5 4.6L3.5 7.6z M3.5 12.4L12 17l8.5-4.6 M3.5 16.8L12 21.4l8.5-4.6",
      title: "Teslim ve entegrasyon",
      body: "Kurum standardında formatlar; CBS ve BIM ortamınıza doğrudan giren veri.",
    },
  ],

  partnerNote:
    "ile saha verilerinize kurulum gerektirmeden mobil ve masaüstünden anında erişin; inceleyin, ölçün, projenize notlar bırakın ve ekibinizle paylaşın.",
  partnerLinkLabel: "Yazılım Hizmetlerimiz",

  mapEyebrow: "Hizmetlerimiz",
  mapHeading: "Her arazi tipine ve her doğruluk beklentisine karşılık gelen bir yöntem.",
  mapHint: "{sehir} şehirde tamamlanan {is} iş için haritadan bir işaret seçin.",
  legendTitle: "Yöntemler",
  legendNote: "Haritadaki işaretler bu yöntemleri gösterir",
  legendLinkLabel: "Tüm hizmetler",

  aboutEyebrow: "Hakkımızda",
  aboutHeading: "İzmir ve Çanakkale'den kalkıyoruz,",
  aboutHeadingAccent: "Türkiye'nin her yerine iniyoruz.",
  aboutBody:
    "Harita mühendisliği ve insansız hava aracı operasyonunu tek ekipte birleştiriyoruz. Sahayı tanıyan bir pilot ve veriyi savunabilen bir mühendis aynı işin iki yarısı.",
};

/**
 * "{sehir} sehirde tamamlanan {is} is..." sablonunu parcalara ayirir.
 *
 * Sayilar bilesende marka rengiyle vurgulanabilsin diye duz metin degil
 * parca dizisi donuyor. Sunucu bagimliligi YOK: acilis sahnesi bastan
 * sona istemci bileseni ve bu yardimciyi dogrudan cagiriyor.
 */
export function fillHint(template: string, values: { sehir: number; is: number }) {
  return template
    .split(/(\{sehir\}|\{is\})/)
    /* Yer tutucu satirin basindaysa split bos bir parca uretiyor;
       ekranda gorunmuyor ama bos bir <span> birakmanin anlami yok. */
    .filter(Boolean)
    .map((part) => {
      if (part === "{sehir}") return { accent: true, text: String(values.sehir) };
      if (part === "{is}") return { accent: true, text: String(values.is) };
      return { accent: false, text: part };
    });
}
