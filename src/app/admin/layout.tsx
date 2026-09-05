import type { Metadata } from "next";

/**
 * Panelin en dis kabugu.
 *
 * Tek isi arama motorlarini uzak tutmak ve zemini kurmak. Oturum
 * gerektiren kabuk bir alt katmanda: (panel)/layout.tsx. Giris sayfasi
 * bilincli olarak o katmanin disinda duruyor.
 *
 * robots.txt zaten /admin'i disariyor; buradaki meta ikinci katman -
 * dogrudan baglanti paylasilirsa da indekslenmesin.
 */
export const metadata: Metadata = {
  title: { default: "Yönetim", template: "%s | Yönetim" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-svh bg-black">{children}</div>;
}
