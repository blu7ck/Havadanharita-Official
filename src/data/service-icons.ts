/**
 * Hazir sembol seti.
 *
 * Haritadaki isaret, lejant ve panel ayni `d` degerini kullaniyor.
 * Yonetici yeni bir hizmet olusturdugunda buradan seciyor; listede
 * olmayan bir sembol gerekirse panelde ham path girisi de var.
 *
 * Hepsi 24x24 viewBox, yalnizca stroke (dolgu yok) - kucuk boyutta
 * okunur kalmalarinin sarti bu.
 */
export type IconPreset = { name: string; path: string };

export const ICON_PRESETS: IconPreset[] = [
  { name: "LiDAR tarama", path: "M12 2v5 M12 7 4 20 M12 7l8 13 M12 7v13 M3 21h18" },
  { name: "Tripod / yersel", path: "M12 4a2 2 0 100 4 2 2 0 000-4 M12 8v4 M12 12l-4 8 M12 12l4 8 M5 9a9 9 0 0114 0" },
  {
    name: "Drone",
    path: "M6 6l3 3 M18 6l-3 3 M6 18l3-3 M18 18l-3-3 M9 9h6v6H9z M6 6m-2 0a2 2 0 104 0 2 2 0 10-4 0 M18 6m-2 0a2 2 0 104 0 2 2 0 10-4 0 M6 18m-2 0a2 2 0 104 0 2 2 0 10-4 0 M18 18m-2 0a2 2 0 104 0 2 2 0 10-4 0",
  },
  { name: "Binişimli kare", path: "M4 4h11v11H4z M9 9h11v11H9z" },
  { name: "Pafta / harita", path: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14" },
  { name: "Küp / 3B", path: "M12 3l8 4.5v9L12 21l-8-4.5v-9z M12 3v18 M4 7.5l8 4.5 8-4.5" },
  { name: "Su / derinlik", path: "M3 6c3-2 6 2 9 0s6-2 9 0 M12 9v7 M9 16h6 M3 20h18" },
  { name: "Katmanlar", path: "M12 3l9 5-9 5-9-5z M3 13l9 5 9-5 M3 17l9 5 9-5" },
  { name: "Grafik / analiz", path: "M4 20V4 M4 20h16 M7 16l4-5 3 3 5-7" },
  { name: "Kod", path: "M9 6l-5 6 5 6 M15 6l5 6-5 6" },
  { name: "Hedef", path: "M12 3v3 M12 18v3 M3 12h3 M18 12h3 M12 8a4 4 0 100 8 4 4 0 000-8" },
  { name: "Uydu", path: "M5 12l7-7 3 3-7 7z M9 16l-4 4 M13 8l3-3 3 3-3 3 M15 15a4 4 0 01-4 4" },
  { name: "Pusula", path: "M12 3a9 9 0 100 18 9 9 0 000-18 M15 9l-2 4-4 2 2-4z" },
  { name: "Ölçüm", path: "M3 9h18v6H3z M7 9v3 M11 9v3 M15 9v3 M19 9v3" },
  { name: "Bina", path: "M4 21V7l7-4 7 4v14 M9 21v-5h4v5 M8 10h2 M14 10h2" },
];
