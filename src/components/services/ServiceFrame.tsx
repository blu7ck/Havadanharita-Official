import Image from "next/image";
import type { ServiceMedia } from "@/data/service-types";

/**
 * Hizmet medyasinin cercevesi.
 *
 * Uc durumu birden karsiliyor: gorsel, video ve HENUZ DOSYA YOKKEN yer
 * tutucu. Yer tutucu bilincli olarak "kirik gorsel" gibi degil, bir olcum
 * cercevesi gibi duruyor - kose isaretleri, hizmet kodu ve ince grid. Bu
 * sayede musteriden gorseller gelmeden once de sayfa duzeni gercek
 * oranlariyla degerlendirilebiliyor.
 *
 * Dosyalar geldiginde tek yapilacak sey services.ts icindeki `media.src`
 * alanini doldurmak; buradaki hicbir sey degismiyor.
 */
export function ServiceFrame({
  media,
  code,
  ratio = "4/3",
  priority = false,
  caption = false,
  sizes = "(min-width: 768px) 50vw, 100vw",
}: {
  media: ServiceMedia;
  code: string;
  ratio?: "4/3" | "16/9";
  priority?: boolean;
  /** Aciklamayi cercevenin altinda yazar. Dosya yokken kapali kalir:
      yer tutucu zaten ayni metni gosteriyor. */
  caption?: boolean;
  sizes?: string;
}) {
  const aspect = ratio === "16/9" ? "aspect-[16/9]" : "aspect-[4/3]";

  return (
    <figure className="w-full">
      <div className={`relative ${aspect} w-full overflow-hidden rounded-2xl border border-ash/70 bg-carbon`}>
        {media.src ? (
          media.kind === "video" ? (
            <video
              className="h-full w-full object-cover"
              src={media.src}
              poster={media.poster}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label={media.alt}
            />
          ) : (
            <Image
              src={media.src}
              alt={media.alt}
              fill
              sizes={sizes}
              priority={priority}
              className="object-cover"
            />
          )
        ) : (
          <Placeholder media={media} code={code} />
        )}

        {/* Ince ic golge: medya cerceveye oturmus hissi verir */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-paper/[0.06]"
        />
      </div>

      {caption && media.src && (
        <figcaption className="mt-2.5 text-[0.75rem] leading-relaxed text-steel">{media.alt}</figcaption>
      )}
    </figure>
  );
}

function Placeholder({ media, code }: { media: ServiceMedia; code: string }) {
  return (
    <div className="absolute inset-0">
      {/* Olcu gridi */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgb(255 255 255 / 0.04) 1px, transparent 1px)," +
            "linear-gradient(to bottom, rgb(255 255 255 / 0.04) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
        }}
      />

      {/* Kose isaretleri - kadraj hissi */}
      <span aria-hidden="true" className="absolute left-4 top-4 h-4 w-4 border-l border-t border-brand/50" />
      <span aria-hidden="true" className="absolute right-4 top-4 h-4 w-4 border-r border-t border-brand/50" />
      <span aria-hidden="true" className="absolute bottom-4 left-4 h-4 w-4 border-b border-l border-brand/50" />
      <span aria-hidden="true" className="absolute bottom-4 right-4 h-4 w-4 border-b border-r border-brand/50" />

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 px-8 text-center">
        <span className="telemetry text-brand/80">
          {code} · {media.kind === "video" ? "VIDEO" : "GÖRSEL"}
        </span>
        <p className="max-w-[22rem] text-[0.8125rem] leading-relaxed text-steel">{media.alt}</p>
      </div>
    </div>
  );
}
