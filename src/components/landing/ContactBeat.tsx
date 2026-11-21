"use client";

import Link from "next/link";
import { BeatLayer } from "./BeatLayer";
import { BEATS } from "@/lib/timeline";
import { company, offices } from "@/data/company";
import { SocialLinks } from "@/components/brand/SocialLinks";
import { PoweredByFixurelabs } from "@/components/brand/PoweredByFixurelabs";
import { useLandingContent } from "./LandingContent";

/**
 * Kapanis sahnesi: dik cekim Canakkale'ye kadar yakinlasmis durumda,
 * uzerinde hakkinda ve iletisim.
 *
 * Yerlesim kadrajin sol ucte birinde: geri kalani haritaya birakiliyor,
 * cunku iki ofisin konumu bu sahnenin gorsel konusu - metin genis
 * birakildiginda tam uzerlerine biniyor.
 *
 * Sol bosluk (pl-44) irtifa seridi icin: 28'de metin serite degecek kadar
 * yaklasip gozde karmasa yaratiyordu.
 * Metnin arkasina soldan sagi soluklasan bir koyu gecis konuyor - kutu
 * cizmeden okunurlugu saglayan en sessiz yol.
 *
 * Bilgiler data/company.ts'ten geliyor; /iletisim sayfasi ve altbilgi de
 * ayni kaynagi kullaniyor.
 */
export function ContactBeat() {
  const landing = useLandingContent();

  return (
    <BeatLayer beat={BEATS.canakkale} fade={0.04}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r
                   from-black via-black/88 to-transparent md:w-[48%]"
      />

      <div className="relative w-full px-6 md:pl-44 md:pr-6">
        <div className="max-w-lg">
          <span className="tech-label mb-4 block">{landing.aboutEyebrow}</span>
          <h2 className="text-balance font-display text-[clamp(1.5rem,3.2vw,2.375rem)] font-bold leading-[1.08] text-paper">
            {landing.aboutHeading}
            <span className="text-brand"> {landing.aboutHeadingAccent}</span>
          </h2>
          <p className="text-balance mt-5 text-[0.9375rem] leading-relaxed text-smoke">
            {landing.aboutBody}
          </p>

          <dl className="mt-7 grid gap-5 sm:grid-cols-2">
            {offices.map((office) => (
              <div key={office.id}>
                <dt>
                  <span className="text-[0.8125rem] font-medium text-paper">{office.city}</span>
                </dt>
                <dd className="mt-1 text-[0.8125rem] leading-relaxed text-smoke">{office.address}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <a
              href={company.phone.href}
              data-lidar-target
              className="text-[0.9375rem] text-mist transition-colors hover:text-brand
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {company.phone.display}
            </a>
            <a
              href={`mailto:${company.email}`}
              data-lidar-target
              className="text-[0.9375rem] text-mist transition-colors hover:text-brand
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {company.email}
            </a>
            <SocialLinks />
          </div>

          <Link
            href="/iletisim"
            data-lidar-target
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-display text-[0.6875rem]
                       font-bold uppercase tracking-[0.16em] text-void transition-colors hover:bg-brand-bright
                       outline-none focus-visible:ring-2 focus-visible:ring-paper"
          >
            Teklif alın
            <span aria-hidden="true">→</span>
          </Link>

          {/* Masaüstü açılışında altbilgi yok; atıf kapanış sahnesinde duruyor. */}
          <div className="mt-8">
            <PoweredByFixurelabs />
          </div>
        </div>
      </div>
    </BeatLayer>
  );
}
