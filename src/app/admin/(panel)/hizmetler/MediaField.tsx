"use client";

import { useRef, useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import type { ServiceDraft } from "@/lib/content/admin-services";

/**
 * Gorsel / video alani.
 *
 * Dosya tarayicidan DOGRUDAN Supabase Storage'a gidiyor, Next sunucusu
 * uzerinden gecmiyor: 50 MB'lik bir video sunucu belleginden gecirmenin
 * hicbir faydasi yok, ustelik sunucusuz ortamlarda istek govdesi
 * sinirlarina takiliyor. Yazma yetkisini RLS kurallari koruyor - oturumu
 * olmayan biri ayni istegi atsa reddedilir.
 */

const LIMITS = {
  image: { bytes: 8 * 1024 * 1024, accept: "image/jpeg,image/png,image/webp,image/avif", label: "8 MB" },
  video: { bytes: 50 * 1024 * 1024, accept: "video/mp4,video/webm", label: "50 MB" },
} as const;

type Media = ServiceDraft["media"];

export function MediaField({
  media,
  slug,
  onChange,
}: {
  media: Media;
  slug: string;
  onChange: (media: Media) => void;
}) {
  const [busy, setBusy] = useState<null | "media" | "poster">(null);
  const [error, setError] = useState<string | null>(null);
  const [progressName, setProgressName] = useState("");
  const mediaInput = useRef<HTMLInputElement>(null);
  const posterInput = useRef<HTMLInputElement>(null);

  async function upload(file: File, target: "media" | "poster") {
    const kind = target === "poster" ? "image" : media.kind;
    const limit = LIMITS[kind];

    if (file.size > limit.bytes) {
      setError(`Dosya çok büyük. Sınır: ${limit.label}.`);
      return;
    }

    setError(null);
    setBusy(target);
    setProgressName(file.name);

    try {
      const supabase = createBrowserSupabase();

      /* Dosya adi temizleniyor: Turkce karakter ve bosluk iceren adlar
         URL'de sorun cikariyor. Zaman damgasi ayni adin uzerine
         yazilmasini onluyor - eski gorsele verilmis bir baglanti
         kirilmasin. */
      const safe = file.name
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-zA-Z0-9.-]/g, "-")
        .toLowerCase();
      const path = `hizmetler/${slug || "genel"}/${Date.now()}-${safe}`;

      const { error: uploadError } = await supabase.storage
        .from("media")
        .upload(path, file, { cacheControl: "31536000", upsert: false });

      if (uploadError) throw new Error(uploadError.message);

      const { data } = supabase.storage.from("media").getPublicUrl(path);

      onChange(
        target === "poster" ? { ...media, poster: data.publicUrl } : { ...media, src: data.publicUrl }
      );
    } catch (e) {
      setError(
        e instanceof Error
          ? `Yüklenemedi: ${e.message}`
          : "Yüklenemedi. Oturumunuz düşmüş olabilir."
      );
    } finally {
      setBusy(null);
      setProgressName("");
    }
  }

  return (
    <section className="rounded-2xl border border-ash/70 bg-carbon/60 p-5">
      <h2 className="font-display text-[0.9375rem] font-semibold text-paper">Görsel / video</h2>
      <p className="mt-1 text-[0.8125rem] leading-relaxed text-smoke">
        Hizmetler sayfasında ve detay sayfasının başında bu görünür. Dosya yüklenmezse yerine
        ölçülü bir yer tutucu çerçeve çizilir.
      </p>

      <div className="mt-4 flex gap-2">
        {(["image", "video"] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() => onChange({ ...media, kind })}
            aria-pressed={media.kind === kind}
            className={`rounded-lg border px-3 py-1.5 text-[0.8125rem] transition-colors
                        outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                          media.kind === kind
                            ? "border-brand/50 bg-brand/10 text-brand"
                            : "border-ash text-smoke hover:text-mist"
                        }`}
          >
            {kind === "image" ? "Görsel" : "Video"}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[13rem_minmax(0,1fr)]">
        <Preview media={media} />

        <div className="flex flex-col gap-3">
          <div>
            <input
              ref={mediaInput}
              type="file"
              accept={LIMITS[media.kind].accept}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void upload(file, "media");
                e.target.value = "";
              }}
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => mediaInput.current?.click()}
                disabled={busy !== null}
                className="rounded-lg border border-ash bg-graphite px-3 py-2 text-[0.8125rem] text-mist
                           transition-colors hover:border-brand/50 hover:text-paper disabled:opacity-60
                           outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {busy === "media" ? "Yükleniyor…" : media.src ? "Değiştir" : "Dosya seç"}
              </button>
              {media.src && (
                <button
                  type="button"
                  onClick={() => onChange({ ...media, src: "" })}
                  className="rounded-lg border border-ash px-3 py-2 text-[0.8125rem] text-steel
                             transition-colors hover:border-red-500/50 hover:text-red-300
                             outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  Kaldır
                </button>
              )}
              <span className="text-[0.75rem] text-steel">en fazla {LIMITS[media.kind].label}</span>
            </div>
          </div>

          {media.kind === "video" && (
            <div>
              <input
                ref={posterInput}
                type="file"
                accept={LIMITS.image.accept}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void upload(file, "poster");
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => posterInput.current?.click()}
                disabled={busy !== null}
                className="rounded-lg border border-ash bg-graphite px-3 py-2 text-[0.8125rem] text-mist
                           transition-colors hover:border-brand/50 hover:text-paper disabled:opacity-60
                           outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {busy === "poster" ? "Yükleniyor…" : media.poster ? "Kapak görselini değiştir" : "Kapak görseli ekle"}
              </button>
              <p className="mt-1.5 text-[0.75rem] leading-relaxed text-steel">
                Video yüklenene kadar gösterilen ilk kare. Boş bırakılabilir.
              </p>
            </div>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-steel">
              Görsel açıklaması <span className="text-brand">(zorunlu)</span>
            </span>
            <input
              value={media.alt}
              onChange={(e) => onChange({ ...media, alt: e.target.value })}
              placeholder="Örn: Hava LiDAR taramasından elde edilen sınıflandırılmış nokta bulutu"
              className="rounded-lg border border-ash bg-black/60 px-3 py-2 text-[0.875rem] text-paper
                         outline-none transition-colors focus:border-brand/60
                         focus-visible:ring-2 focus-visible:ring-brand"
            />
            <span className="text-[0.75rem] leading-relaxed text-steel">
              Ekran okuyucular bunu okur, görsel araması bunu indeksler ve dosya yüklenmediğinde
              yer tutucu çerçevede bu yazı görünür. Ne olduğunu tarif edin.
            </span>
          </label>

          {busy && <p className="text-[0.75rem] text-steel">{progressName} yükleniyor…</p>}

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-[0.8125rem] text-red-300"
            >
              {error}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function Preview({ media }: { media: Media }) {
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-ash/70 bg-black/60">
      {media.src ? (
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
          // eslint-disable-next-line @next/next/no-img-element -- panel onizlemesi; optimizasyon gereksiz
          <img src={media.src} alt="" className="h-full w-full object-cover" />
        )
      ) : (
        <div className="grid h-full place-items-center px-4 text-center">
          <span className="text-[0.75rem] leading-relaxed text-steel">
            Dosya yok — sitede yer tutucu çerçeve görünür
          </span>
        </div>
      )}
    </div>
  );
}
