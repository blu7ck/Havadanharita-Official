/**
 * Birlikte calisilan kurumlar.
 *
 * Ayni liste iki yerde kullaniliyor: acilis sayfasindaki serit yalnizca
 * `featured` olanlari gosteriyor, /referanslar sayfasi tumunu listeliyor.
 * Seritteki her logo referans sayfasindaki kendi bolumune baglaniyor, yani
 * ziyaretci seritten tum bilgiye ulasabiliyor.
 *
 * Admin panel bu semayi yonetecek: hangi kurumun seritte gosterilecegi
 * (`featured`) ve siralamasi (`order`) oradan secilecek.
 */
export type Partner = {
  id: string;
  name: string;
  /** Seritte ve referans sayfasinda gosterilen logo */
  logo: { src: string; width: number; height: number };
  /** Kurumun kendi sitesi - referans sayfasinda disa baglanti olarak */
  website?: string;
  /** Bu isbirliginin ne oldugu */
  role: string;
  /**
   * Bu isbirligi hangi hizmetin parcasi.
   *
   * Doluysa o hizmetin detay sayfasinda ("/hizmetler/<slug>") ortak
   * kutusu ciziliyor. Slug'a gore ozel durum yazmak yerine iliskiyi
   * VERIDE tutmak, yarin bir LiDAR donanim ortagi eklendiginde kodu
   * degistirmeden calismasini sagliyor.
   */
  serviceSlug?: string;
  /** Ortagin bu isbirliginde kullanilan urunu */
  product?: { name: string; url: string; description: string };
  /** Acilis seridinde gosterilsin mi (admin panelden) */
  featured: boolean;
  /** Seritteki siralama (kucuk once) */
  order: number;
};

export const partners: Partner[] = [
  {
    id: "fixurelabs",
    name: "Fixurelabs",
    logo: { src: "/brand/fixurelabs-logo-signature.png", width: 2544, height: 658 },
    website: "https://fixurelabs.dev",
    role: "Yazılım iş ortağı — coğrafi veri görüntüleme platformu CartaX'in geliştiricisi",
    serviceSlug: "yazilim",
    product: {
      name: "CartaX",
      url: "https://cartax.fixurelabs.dev",
      description:
        "Coğrafi veri görüntüleme platformu: ortofoto, nokta bulutu ve üç boyutlu modeller tarayıcıdan açılıyor; kurulum, lisans ve indirme gerekmiyor.",
    },
    featured: true,
    order: 1,
  },
];

/** Bir hizmete bagli ortaklar. Bos dizi donebilir. */
export function partnersForService(slug: string): Partner[] {
  return partners.filter((p) => p.serviceSlug === slug).sort((a, b) => a.order - b.order);
}

/** Acilis seridinde gosterilecekler, siralanmis. */
export const featuredPartners = partners
  .filter((p) => p.featured)
  .sort((a, b) => a.order - b.order);

/** Seritte logo gelene kadar duran bos slot sayisi. */
export const PARTNER_SLOT_COUNT = 6;
