"use client";

import { useRef, useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/browser";

/**
 * Kompakt medya yukleyici — OPSIYONEL alanlar icin.
 *
 * Hizmet formundaki MediaField'dan farki: orada medya sayfanin ana
 * gorseli, burada bir isin yanindaki istege bagli ek. Bu yuzden kucuk,
 * satir arasina giriyor ve dosya yokken "eksik" gibi durmuyor.
 *
 * Dosya tarayicidan dogrudan Supabase Storage'a gidiyor; yazma yetkisini
 * RLS koruyor.
 */

const LIMITS = {
  image: { bytes: 8 * 1024 * 1024, accept: "image/jpeg,image/png,image/webp,image/avif", label: "8 MB" },
  video: { bytes: 50 * 1024 * 1024, accept: "video/mp4,video/webm", label: "50 MB" },
} as const;

export type UploadMedia = { kind: "image" | "video"; src: string; poster: string; alt: string };

export function MediaUploader({
  media,
  folder,
  onChange,
  allowedKinds,
  showAlt = true,
  optional = true,
}: {
  media: UploadMedia;
  /** Storage icindeki klasor: "sahalar/gaziantep" gibi */
  folder: string;
  onChange: (media: UploadMedia) => void;
  allowedKinds?: readonly UploadMedia["kind"][];
  showAlt?: boolean;
  optional?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const kinds =
    allowedKinds && allowedKinds.length > 0
      ? allowedKinds
      : (["image", "video"] as const);
  const kind = kinds.includes(media.kind) ? media.kind : kinds[0];

  async function upload(file: File) {
    const limit = LIMITS[kind];
    if (file.size > limit.bytes) {
      setError(`Dosya çok büyük. Sınır: ${limit.label}.`);
      return;
    }

    setError(null);
    setBusy(true);

    try {
      const supabase = createBrowserSupabase();
      const safe = file.name
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-zA-Z0-9.-]/g, "-")
        .toLowerCase();
      const path = `${folder || "genel"}/${Date.now()}-${safe}`;

      const { error: uploadError } = await supabase.storage
        .from("media")
        .upload(path, file, { cacheControl: "31536000", upsert: false });
      if (uploadError) throw new Error(uploadError.message);

      const { data } = supabase.storage.from("media").getPublicUrl(path);
      onChange({ ...media, src: data.publicUrl });
    } catch (e) {
      setError(e instanceof Error ? `Yüklenemedi: ${e.message}` : "Yüklenemedi.");
    } finally {
      setBusy(false);
    }
  }

  const hasMedia = Boolean(media.src);

  return (
    <div className="rounded-lg border border-ash/50 bg-black/30 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-steel">
          {kinds.length === 1 ? (kind === "image" ? "Logo" : "Video") : "Görsel / video"}
        </span>
        {optional && <span className="text-[0.6875rem] text-steel">opsiyonel</span>}

        <div className="ml-auto flex items-center gap-1.5">
          {kinds.length > 1 &&
            kinds.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onChange({ ...media, kind: option })}
                aria-pressed={media.kind === option}
                className={`rounded px-2 py-1 text-[0.6875rem] transition-colors
                            outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                              media.kind === option
                                ? "bg-brand/15 text-brand"
                                : "text-steel hover:text-mist"
                            }`}
              >
                {option === "image" ? "Görsel" : "Video"}
              </button>
            ))}
        </div>
      </div>

      <div className="mt-3 flex items-start gap-3">
        <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded border border-ash/60 bg-black/60">
          {hasMedia ? (
            media.kind === "video" ? (
              <video
                src={media.src}
                poster={media.poster || undefined}
                muted
                loop
                autoPlay
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- panel onizlemesi
              <img src={media.src} alt="" className="h-full w-full object-cover" />
            )
          ) : (
            <span className="grid h-full place-items-center text-[0.625rem] text-steel">yok</span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <input
            ref={input}
            type="file"
            accept={LIMITS[kind].accept}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
              e.target.value = "";
            }}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => input.current?.click()}
              disabled={busy}
              className="rounded border border-ash bg-graphite px-2.5 py-1.5 text-[0.75rem] text-mist
                         transition-colors hover:border-brand/50 hover:text-paper disabled:opacity-60
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {busy ? "Yükleniyor…" : hasMedia ? "Değiştir" : "Dosya seç"}
            </button>
            {hasMedia && (
              <button
                type="button"
                onClick={() => onChange({ ...media, src: "", poster: "" })}
                className="rounded border border-ash px-2.5 py-1.5 text-[0.75rem] text-steel
                           transition-colors hover:border-red-500/50 hover:text-red-300
                           outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                Kaldır
              </button>
            )}
            <span className="text-[0.6875rem] text-steel">en fazla {LIMITS[kind].label}</span>
          </div>

          {hasMedia && showAlt && (
            <input
              value={media.alt}
              onChange={(e) => onChange({ ...media, alt: e.target.value })}
              placeholder="Görselin açıklaması (zorunlu)"
              className="w-full rounded border border-ash bg-black/60 px-2.5 py-1.5 text-[0.8125rem] text-paper
                         outline-none transition-colors focus:border-brand/60
                         focus-visible:ring-2 focus-visible:ring-brand"
            />
          )}

          {error && (
            <p role="alert" className="text-[0.75rem] text-red-300">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
