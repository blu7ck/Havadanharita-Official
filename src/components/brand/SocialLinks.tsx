import { company } from "@/data/company";

const LINK_CLASS =
  "inline-flex items-center gap-2 text-[0.9375rem] text-mist transition-colors " +
  "hover:text-brand outline-none focus-visible:ring-2 focus-visible:ring-brand";

export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap gap-x-8 gap-y-3 ${className}`}>
      <a
        href={company.linkedin}
        target="_blank"
        rel="noreferrer noopener"
        data-lidar-target
        aria-label="LinkedIn — yeni sekmede açılır"
        className={LINK_CLASS}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[1.15em] w-[1.15em]" fill="currentColor">
          <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.42v1.56h.05a3.75 3.75 0 013.38-1.85c3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.07 2.07 0 110-4.14 2.07 2.07 0 010 4.14zM7.12 20.45H3.55V9h3.57zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z" />
        </svg>
        LinkedIn
      </a>
      <a
        href={company.instagram}
        target="_blank"
        rel="noreferrer noopener"
        data-lidar-target
        aria-label="Instagram — yeni sekmede açılır"
        className={LINK_CLASS}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[1.15em] w-[1.15em]" fill="none">
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="5"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="17.5" cy="6.8" r="1" fill="currentColor" />
        </svg>
        Instagram
      </a>
    </div>
  );
}
