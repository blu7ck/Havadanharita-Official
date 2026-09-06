"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LogoLockup } from "@/components/brand/Logo";
import { viewport } from "@/lib/viewport-state";

/* "Ana Sayfa" bilincli olarak yok: soldaki marka isareti zaten ana sayfaya
   goturuyor, ayni hedefi iki kez listelemek gereksiz. */
const links = [
  { href: "/hizmetler", label: "Hizmetlerimiz" },
  { href: "/projeler", label: "Örnek Projeler" },
  { href: "/referanslar", label: "Referanslar" },
];

type Props = {
  /** cinematic: acilis sahnesinde logonun altinda durur, scroll ile ust bara yapisir.
   *  solid: ic sayfalarda hep ustte. */
  variant?: "cinematic" | "solid";
};

export function Navbar({ variant = "solid" }: Props) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const shellRef = useRef<HTMLElement>(null);
  const cinematic = variant === "cinematic";

  /* Sinematik varyantta yerlesme her karede scroll'a bagli.
     React state yerine CSS degiskenine yaziyoruz - render tetiklenmiyor. */
  useEffect(() => {
    if (!cinematic) return;
    let raf = 0;
    const tick = () => {
      const dock = Math.min(1, viewport.scrollEased / 0.05);
      shellRef.current?.style.setProperty("--dock", dock.toFixed(4));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cinematic]);

  return (
    <header
      ref={shellRef}
      className={`pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4 ${
        cinematic ? "nav-dock" : "top-5"
      }`}
      style={cinematic ? ({ "--dock": 0 } as React.CSSProperties) : undefined}
    >
      {/* Tasarimdaki navbar: pill kabuk, saginda ona yapisik iletisim
          butonu. Buton ayri bir hap degil, kabugun sag ucunu olusturuyor -
          bu yuzden kabukta overflow-hidden ve sag tarafta padding yok. */}
      <nav
        className="pointer-events-auto flex items-center overflow-hidden rounded-full border border-ash/70
                   bg-carbon/90 py-0 pl-2 pr-0 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl"
      >
        {/* Acilista logo zaten dev boyutta sahnede duruyor; buradaki isaret
            ancak sahne kaymaya baslayinca aciliyor. */}
        <div className={cinematic ? "nav-mark" : ""}>
          <Link
            href="/"
            className="ml-1 mr-2 flex items-center rounded-full px-1.5 py-1 outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <LogoLockup markClass="h-12 w-auto" priority />
          </Link>
        </div>

        <ul className="hidden items-center md:flex">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  data-lidar-target
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-full px-4 py-3.5 text-[0.875rem] transition-colors duration-300
                    outline-none focus-visible:ring-2 focus-visible:ring-brand
                    ${active ? "text-paper" : "text-smoke hover:text-mist"}`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
          className="mx-1 grid h-10 w-10 place-items-center rounded-full text-mist outline-none
                     focus-visible:ring-2 focus-visible:ring-brand md:hidden"
        >
          <span className="relative block h-3 w-4" aria-hidden="true">
            <span className={`absolute inset-x-0 top-0 h-[1.5px] bg-current transition-transform duration-300 ${menuOpen ? "translate-y-[5.25px] rotate-45" : ""}`} />
            <span className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-current transition-transform duration-300 ${menuOpen ? "-translate-y-[5.25px] -rotate-45" : ""}`} />
          </span>
        </button>

        {/* data-lidar-perch: takipci drone bu dugmenin uzerine geldiginde
            huzmeyi sondurup uzerine KONUYOR (bkz. LidarCursor). Tarama
            hareketi dikkati dagitiyordu; asil eylem dugmesinde sahnenin
            durmasi cagriyi one cikariyor. */}
        <Link
          href="/iletisim"
          data-lidar-target
          data-lidar-perch
          className="ml-2 self-stretch bg-brand px-7 text-[0.6875rem] font-bold uppercase leading-[3.25rem]
                     tracking-[0.18em] text-void transition-colors duration-300 hover:bg-brand-bright
                     outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-inset"
        >
          İletişim
        </Link>
      </nav>

      {menuOpen && (
        <div className="pointer-events-auto absolute inset-x-4 top-[calc(100%+0.5rem)] rounded-2xl border border-ash/70 bg-carbon/95 p-2 backdrop-blur-xl md:hidden">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className={`block rounded-xl px-4 py-3 text-sm ${pathname === l.href ? "bg-graphite text-paper" : "text-smoke"}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
