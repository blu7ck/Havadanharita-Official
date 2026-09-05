/**
 * Marka isareti, jpeg'ten SVG olarak yeniden cizildi (seffaf zemin, olceklenebilir).
 * Musteride orijinal vektor (AI/EPS/SVG) varsa bu path'ler onunla degistirilmeli.
 */
export function LogoMark({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 200 152" className={className} role={title ? "img" : "presentation"} aria-label={title} aria-hidden={title ? undefined : true}>
      {/* ust chevron - kanat cizgisi */}
      <path d="M2 34 L100 4 L198 34 L196 41 L100 16 L4 41 Z" fill="currentColor" />
      {/* alt govde - kalkan V'si */}
      <path
        d="M6 48 L6 78 L100 148 L194 78 L194 48 L176 48 L176 70 L100 126 L24 70 L24 48 Z"
        fill="var(--color-brand)"
      />
      {/* sabit kanatli drone silueti */}
      <g fill="var(--color-brand)">
        <path d="M100 96 L110 122 L90 122 Z" />
        <rect x="98" y="82" width="4" height="16" rx="1" />
        <circle cx="100" cy="80" r="4.5" />
        <path d="M96 80 C82 74, 58 74, 46 79 C58 84, 82 86, 96 80 Z" />
        <path d="M104 80 C118 74, 142 74, 154 79 C142 84, 118 86, 104 80 Z" />
      </g>
    </svg>
  );
}

/** Yatay kilit - navbar ve altbilgi icin. */
export function LogoLockup({ className = "", markClass = "h-7 w-auto" }: { className?: string; markClass?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className={`${markClass} text-paper`} />
      <span className="font-[family-name:var(--font-display)] text-[0.95rem] font-extrabold leading-none tracking-[0.02em]">
        <span className="text-paper">HAVADAN</span> <span className="text-brand">HARİTA</span>
      </span>
      <span className="sr-only">Havadan Harita</span>
    </span>
  );
}

/** Dikey kilit - acilis sahnesindeki buyuk kullanim, orijinal dizilime sadik. */
export function LogoStacked({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex flex-col items-center ${className}`}>
      <LogoMark className="w-full text-paper" title="Havadan Harita" />
      <span className="mt-4 font-[family-name:var(--font-display)] text-[clamp(1.5rem,4.2vw,3.25rem)] font-extrabold leading-none tracking-[0.01em]">
        <span className="text-paper">HAVADAN</span> <span className="text-brand">HARİTA</span>
      </span>
    </span>
  );
}
