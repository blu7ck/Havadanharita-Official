/**
 * Firmanin resmi bilgileri ve ofisleri.
 *
 * Tek kaynak: acilis sayfasinin kapanis sahnesi, /iletisim sayfasi ve
 * altbilgi bunlardan besleniyor - adres bir yerde guncellenince her yerde
 * guncelleniyor.
 */
/* Ofisler arasinda "merkez / sube" ayrimi TASINMIYOR: iki ofis de ayni
   isi yapiyor, ziyaretci icin hangisinin merkez oldugu bir sey ifade
   etmiyordu - yalnizca sehir ve adres anlamli. */
export type Office = {
  id: string;
  city: string;
  address: string;
  /** Haritadaki isaretin yaklasik konumu */
  lat: number;
  lon: number;
};

/* Sitede yalnizca ticari unvan ve iletisim kanallari yayimlaniyor.
   Vergi dairesi, T.C./VKN ve yetkili kisi adi bilincli olarak burada
   tutulmuyor: tanitim sitesinde bu bilgilerin bulunmasi gereksiz bir
   ifsa. Fatura ve sozlesme surecleri bunlari kendi kanalindan alacak. */
export const company = {
  legalName: "Havadan Harita Mühendislik ve Yazılım Hizmetleri",
  phone: { display: "+90 506 955 86 86", href: "tel:+905069558686" },
  email: "info@havadanharita.com",
  linkedin: "https://www.linkedin.com/in/havadanharita",
  instagram: "https://www.instagram.com/havadan.harita/",
} as const;

export const offices: Office[] = [
  {
    id: "izmir",
    city: "İzmir",
    address: "Adalet Mah. Manas Bul. Folkart Towers No:39/3408 Bayraklı/İzmir",
    // Folkart Towers, Bayrakli - yaklasik
    lat: 38.4553,
    lon: 27.1789,
  },
  {
    id: "canakkale",
    city: "Çanakkale",
    address: "İsmetpaşa Mah. Demircioğlu Cad. Değirmenci Apt. A Blok No:102/15 Merkez/Çanakkale",
    /* Canakkale kent merkezi, bogazin Anadolu yakasi.
       Kiyiya cok yakin oldugu icin isaret 50m cozunurluklu sinir verisinde
       denize dusebiliyordu; nokta kara tarafina cekildi. */
    lat: 40.1553,
    lon: 26.4205,
  },
];

/** Kapanis sahnesinin cerceve merkezi: iki ofisi de kadraja alan nokta. */
export const OFFICE_FRAME = {
  lat: (offices[0].lat + offices[1].lat) / 2,
  lon: (offices[0].lon + offices[1].lon) / 2,
};
