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
    featured: true,
    order: 1,
  },
];

/** Acilis seridinde gosterilecekler, siralanmis. */
export const featuredPartners = partners
  .filter((p) => p.featured)
  .sort((a, b) => a.order - b.order);

/** Seritte logo gelene kadar duran bos slot sayisi. */
export const PARTNER_SLOT_COUNT = 6;
