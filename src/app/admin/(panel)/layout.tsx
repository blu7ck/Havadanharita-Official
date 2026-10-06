import Link from "next/link";
import { LogoLockup } from "@/components/brand/Logo";
import { requireAdmin } from "@/lib/auth/session";
import { signOut } from "../actions";

/**
 * Oturum gerektiren panel kabugu.
 *
 * `requireAdmin()` burada bir kez cagriliyor ama bu TEK savunma degil:
 * her sunucu eylemi kendi kontrolunu yapiyor (bkz. hizmetler/actions.ts).
 * Layout kontrolu kullaniciyi dogru yere yollamak icin; yetkiyi veriye en
 * yakin yer koruyor.
 */
const NAV = [
  { href: "/admin", label: "Genel bakış", exact: true },
  { href: "/admin/hizmetler", label: "Hizmetler", exact: false },
  { href: "/admin/sahalar", label: "Sahalar", exact: false },
  { href: "/admin/referanslar", label: "Referanslar", exact: false },
  { href: "/admin/duzenle", label: "Düzenle", exact: false },
  { href: "/admin/talepler", label: "Talepler", exact: false },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-20 border-b border-ash/60 bg-black/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-6 px-6 py-3">
          <Link
            href="/admin"
            className="shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <LogoLockup markClass="h-8 w-auto" />
          </Link>

          <nav aria-label="Panel" className="flex items-center gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-1.5 text-[0.8125rem] text-mist transition-colors
                           hover:bg-graphite hover:text-paper
                           outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="text-[0.75rem] text-smoke transition-colors hover:text-brand
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Siteyi gör ↗
            </Link>
            <span className="hidden text-[0.75rem] text-steel sm:inline">{session.email}</span>
            <form action={signOut}>
              <button
                type="submit"
                className="rounded-lg border border-ash px-3 py-1.5 text-[0.75rem] text-smoke
                           transition-colors hover:border-brand/50 hover:text-paper
                           outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                Çıkış
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
