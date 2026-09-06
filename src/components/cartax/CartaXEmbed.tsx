/**
 * CartaX gömülü görüntüleyici.
 *
 * Havadanharita'nın CartaX hesabında "herkese açık + süresiz" bir paylaşım açılır,
 * paylaşımın "Göm" sekmesinden alınan kod (ya da yalnızca paylaşım kimliği) panelden
 * projeye yazılır; bu bileşen onu güvenli bir iframe olarak çizer.
 *
 * Neden ayrı bileşen: iframe'in adresi YALNIZ CartaX kökünden üretilir — panelden
 * gelen metin ne olursa olsun (tam kod, link, kimlik) içinden sadece paylaşım kimliği
 * (UUID) çıkarılır. Böylece yönetici yanlışlıkla başka bir siteyi gömemez.
 *
 * `referrerPolicy="strict-origin-when-cross-origin"`: CartaX, paylaşımda alan adı
 * beyaz listesi açıksa isteği Referer'daki origin ile doğrular; bu ayar Referer'ın
 * yalnızca origin'i (https://havadanharita.com) taşımasını garanti eder.
 */

const CARTAX_ORIGIN = process.env.NEXT_PUBLIC_CARTAX_ORIGIN ?? "https://cartax.fixurelabs.dev";

const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

/**
 * Panelden gelen metinden paylaşım kimliğini çıkarır. Kabul edilen biçimler:
 *   - "3f2a…-…" (çıplak UUID)
 *   - "https://cartax.fixurelabs.dev/share?share_id=…" (paylaşım linki)
 *   - "https://cartax.fixurelabs.dev/embed?share_id=…" (gömme adresi)
 *   - CartaX'in ürettiği tam `<iframe … src="…embed?share_id=…">` kodu
 * Geçersizse null döner; bileşen hiçbir şey çizmez.
 */
export function parseCartaXShareId(input: string | null | undefined): string | null {
  const text = String(input ?? "").trim();
  if (!text) return null;
  const fromQuery = text.match(/share_id=([0-9a-f-]{36})/i)?.[1];
  const candidate = fromQuery ?? text.match(UUID_RE)?.[0];
  if (!candidate) return null;
  return UUID_RE.test(candidate) && candidate.length === 36 ? candidate.toLowerCase() : null;
}

type Props = {
  /** Paylaşım kimliği, linki ya da CartaX'in ürettiği tam gömme kodu. */
  share: string | null | undefined;
  /** Erişilebilirlik başlığı (iframe title). */
  title?: string;
  /** Görüntüleyici yüksekliği (px). Genişlik daima %100. */
  height?: number;
  className?: string;
};

export function CartaXEmbed({ share, title, height = 560, className }: Props) {
  const shareId = parseCartaXShareId(share);
  if (!shareId) return null;
  const src = `${CARTAX_ORIGIN}/embed?share_id=${shareId}`;
  return (
    <figure className={["overflow-hidden rounded-xl border border-ash/60 bg-carbon/60", className].filter(Boolean).join(" ")}>
      <div className="relative w-full" style={{ height }}>
        <iframe
          src={src}
          title={title ?? "CartaX görüntüleyici"}
          loading="lazy"
          allow="fullscreen; geolocation"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
      <figcaption className="flex items-center justify-between gap-3 px-4 py-2 font-mono text-[0.625rem] tracking-[0.1em] text-steel">
        <span>3B / harita verisi</span>
        {/* Baglanti CartaX'in kendi renginde: marka sarisi bu sitenin
            vurgusu, buradaki satir ise baska bir urunun imzasi. */}
        <a
          href={CARTAX_ORIGIN}
          target="_blank"
          rel="noopener"
          className="text-cartax transition-colors hover:text-cartax-bright hover:underline"
        >
          CartaX ile görüntüleyin
        </a>
      </figcaption>
    </figure>
  );
}
