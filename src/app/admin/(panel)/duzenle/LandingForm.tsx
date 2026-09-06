"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { LandingContent } from "@/data/landing";
import type { LegendService } from "@/lib/content/admin-landing";
import { ICON_PRESETS } from "@/data/service-icons";
import { saveLandingContent, setLegendVisibility, reorderLegend } from "./actions";

/**
 * Acilis sayfasi duzenleyicisi.
 *
 * Bolumler sayfadaki SIRAYLA diziliyor - yonetici duzenledigi metnin
 * nerede gorunecegini tahmin etmek zorunda kalmasin. Her bolumun
 * basinda o metnin sahnedeki yeri bir cumleyle yaziyor.
 *
 * Yontem gorunurlugu ayri bir eylemle aninda kaydediliyor (kutucuk ve
 * siralama), metinler ise tek "Kaydet" ile. Ikisini birlestirmek
 * gorunurluk degistirmek icin butun formu kaydetmeyi gerektirirdi.
 */
export function LandingForm({
  initial,
  services,
}: {
  initial: LandingContent;
  services: LegendService[];
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<LandingContent>(initial);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const set = <K extends keyof LandingContent>(key: K, value: LandingContent[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setSaved(false);
  };

  const patchStep = (index: number, patch: Partial<LandingContent["heroSteps"][number]>) => {
    setDraft((d) => ({
      ...d,
      heroSteps: d.heroSteps.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    }));
    setSaved(false);
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await saveLandingContent(draft);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSaved(true);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="pb-24">
      <h1 className="font-display text-2xl font-bold text-paper">Açılış sayfası</h1>
      <p className="mt-2 max-w-2xl text-[0.875rem] leading-relaxed text-smoke">
        Ana sayfadaki sahne metinleri. Kaydettiğiniz anda siteye yansır.
      </p>

      <div className="mt-8 flex flex-col gap-6">
        <Section
          title="Karşılama"
          where="Logonun hemen üstündeki küçük yazı."
        >
          <Field label="Üst yazı" value={draft.heroEyebrow} onChange={(v) => set("heroEyebrow", v)} />
        </Section>

        <Section
          title="Süreç adımları"
          where="Navbarın altında, uçtan uca ölçek üzerinde duran üç adım."
        >
          <div className="flex flex-col gap-4">
            {draft.heroSteps.map((step, i) => (
              <div key={i} className="rounded-xl border border-ash/60 bg-black/30 p-4">
                <div className="mb-3 flex items-center gap-3">
                  <span className="telemetry text-brand">{String(i + 1).padStart(2, "0")}</span>
                  <IconPicker value={step.icon} onChange={(icon) => patchStep(i, { icon })} />
                </div>
                <Field label="Başlık" value={step.title} onChange={(title) => patchStep(i, { title })} />
                <Field
                  className="mt-3"
                  label="Açıklama"
                  value={step.body}
                  onChange={(body) => patchStep(i, { body })}
                  multiline
                />
              </div>
            ))}
          </div>
        </Section>

        <Section
          title="İş birliği cümlesi"
          where="Süreç adımlarının altında, başında CartaX işareti duran italik satır."
        >
          <Field
            label="Cümle"
            value={draft.partnerNote}
            onChange={(v) => set("partnerNote", v)}
            multiline
            hint="Cümlenin başındaki CartaX işareti sabittir; buraya yazdığınız metin onun devamıdır."
          />
          <Field
            className="mt-3"
            label="Bağlantı yazısı"
            value={draft.partnerLinkLabel}
            onChange={(v) => set("partnerLinkLabel", v)}
            hint="Yazılım hizmeti sayfasına giden bağlantının metni."
          />
        </Section>

        <Section
          title="Harita sahnesi"
          where="Türkiye haritasının göründüğü bölümde, sol üstteki metinler."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Üst yazı" value={draft.mapEyebrow} onChange={(v) => set("mapEyebrow", v)} />
            <Field
              label="İşaret seçme ipucu"
              value={draft.mapHint}
              onChange={(v) => set("mapHint", v)}
              hint="{sehir} ve {is} yazdığınız yere gerçek sayılar gelir."
            />
          </div>
          <Field
            className="mt-3"
            label="Başlık"
            value={draft.mapHeading}
            onChange={(v) => set("mapHeading", v)}
            multiline
          />
        </Section>

        <Section
          title="Yöntem lejantı"
          where="Haritanın altındaki şerit: başlık, açıklama ve bağlantı yazısı."
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Başlık" value={draft.legendTitle} onChange={(v) => set("legendTitle", v)} />
            <Field label="Açıklama" value={draft.legendNote} onChange={(v) => set("legendNote", v)} />
            <Field
              label="Bağlantı yazısı"
              value={draft.legendLinkLabel}
              onChange={(v) => set("legendLinkLabel", v)}
            />
          </div>
        </Section>

        <LegendVisibility services={services} />

        <Section
          title="Hakkımızda"
          where="Kapanış sahnesi: İzmir ve Çanakkale'ye yaklaşıldığında soldaki metin."
        >
          <Field label="Üst yazı" value={draft.aboutEyebrow} onChange={(v) => set("aboutEyebrow", v)} />
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field
              label="Başlık — ilk yarı"
              value={draft.aboutHeading}
              onChange={(v) => set("aboutHeading", v)}
              multiline
            />
            <Field
              label="Başlık — vurgulu yarı"
              value={draft.aboutHeadingAccent}
              onChange={(v) => set("aboutHeadingAccent", v)}
              multiline
              hint="Bu bölüm marka sarısıyla yazılır."
            />
          </div>
          <Field
            className="mt-3"
            label="Metin"
            value={draft.aboutBody}
            onChange={(v) => set("aboutBody", v)}
            multiline
            rows={4}
          />
        </Section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ash/60 bg-black/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-6 py-3">
          {error && (
            <p role="alert" className="min-w-0 flex-1 truncate text-[0.8125rem] text-red-300">
              {error}
            </p>
          )}
          {!error && saved && (
            <p role="status" className="min-w-0 flex-1 text-[0.8125rem] text-brand">
              Kaydedildi — açılış sayfası güncellendi.
            </p>
          )}
          {!error && !saved && <span className="flex-1" />}

          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-brand px-5 py-2.5 font-display text-[0.75rem] font-bold uppercase
                       tracking-[0.14em] text-void transition-colors hover:bg-brand-bright
                       disabled:cursor-not-allowed disabled:opacity-60
                       outline-none focus-visible:ring-2 focus-visible:ring-paper"
          >
            {pending ? "Kaydediliyor…" : "Kaydet"}
          </button>
        </div>
      </div>
    </form>
  );
}

/**
 * Lejantta hangi yontemin gorunecegi ve sirasi.
 *
 * Degisiklikler ANINDA kaydediliyor - form gonderiminden bagimsiz.
 * Siralama burada degistirildiginde hizmetler sayfasindaki sira da
 * degisiyor; ikisi ayni `sort_order` alanini paylasiyor ve iki farkli
 * sira tutmak kafa karistirici olurdu.
 */
function LegendVisibility({ services }: { services: LegendService[] }) {
  const [list, setList] = useState(services);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle(service: LegendService) {
    const previous = list;
    setList((l) => l.map((s) => (s.id === service.id ? { ...s, showInLegend: !s.showInLegend } : s)));
    setError(null);
    startTransition(async () => {
      try {
        await setLegendVisibility(service.id, !service.showInLegend);
      } catch (e) {
        setList(previous);
        setError(e instanceof Error ? e.message : "Değiştirilemedi.");
      }
    });
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const previous = list;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    setList(next);
    setError(null);
    startTransition(async () => {
      try {
        await reorderLegend(next.map((s) => s.id));
      } catch (e) {
        setList(previous);
        setError(e instanceof Error ? e.message : "Sıralama kaydedilemedi.");
      }
    });
  }

  return (
    <section className="rounded-2xl border border-ash/70 bg-carbon/60 p-5">
      <h2 className="font-display text-[0.9375rem] font-semibold text-paper">
        Lejantta görünen yöntemler
      </h2>
      <p className="mt-1 max-w-2xl text-[0.8125rem] leading-relaxed text-smoke">
        Haritanın altındaki şeritte hangi yöntemlerin görüneceği ve sırası. Buradaki sıra
        hizmetler sayfasında da geçerlidir. Değişiklikler anında kaydedilir.
      </p>

      {error && (
        <p role="alert" className="mt-3 text-[0.8125rem] text-red-300">
          {error}
        </p>
      )}

      <ul className={`mt-4 overflow-hidden rounded-xl border border-ash/60 ${pending ? "opacity-70" : ""}`}>
        {list.map((s, i) => (
          <li
            key={s.id}
            className="flex items-center gap-3 border-b border-ash/60 bg-black/30 px-3 py-2.5 last:border-b-0"
          >
            <div className="flex flex-col">
              <button
                type="button"
                aria-label={`${s.title} yukarı`}
                disabled={i === 0 || pending}
                onClick={() => move(i, -1)}
                className="px-1 text-[0.5rem] text-steel transition-colors hover:text-brand
                           disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                ▲
              </button>
              <button
                type="button"
                aria-label={`${s.title} aşağı`}
                disabled={i === list.length - 1 || pending}
                onClick={() => move(i, 1)}
                className="px-1 text-[0.5rem] text-steel transition-colors hover:text-brand
                           disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                ▼
              </button>
            </div>

            <span
              aria-hidden="true"
              className="grid h-7 w-7 shrink-0 place-items-center rounded border border-frost/20 bg-black/60 text-frost"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4">
                <path
                  d={s.icon || "M12 8v8 M8 12h8"}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>

            <span className="telemetry text-brand">{s.code}</span>
            <span className="min-w-0 flex-1 truncate text-[0.875rem] text-mist">{s.title}</span>

            {!s.published && (
              <span className="shrink-0 text-[0.6875rem] uppercase tracking-[0.1em] text-steel">
                taslak
              </span>
            )}

            <label className="flex shrink-0 items-center gap-2">
              <input
                type="checkbox"
                checked={s.showInLegend}
                onChange={() => toggle(s)}
                disabled={pending}
                className="h-4 w-4 accent-[#ffcd00]"
              />
              <span className="text-[0.75rem] text-smoke">Lejantta</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ parca */

function Section({
  title,
  where,
  children,
}: {
  title: string;
  where: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-ash/70 bg-carbon/60 p-5">
      <h2 className="font-display text-[0.9375rem] font-semibold text-paper">{title}</h2>
      <p className="mt-1 max-w-2xl text-[0.8125rem] leading-relaxed text-smoke">{where}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const inputClass =
  "w-full rounded-lg border border-ash bg-black/60 px-3 py-2 text-[0.875rem] leading-relaxed text-paper " +
  "outline-none transition-colors focus:border-brand/60 focus-visible:ring-2 focus-visible:ring-brand";

function Field({
  label,
  value,
  onChange,
  hint,
  multiline,
  rows = 2,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  multiline?: boolean;
  rows?: number;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-steel">
        {label}
      </span>
      {multiline ? (
        <textarea
          value={value}
          rows={rows}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} resize-y`}
        />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      )}
      {hint && <span className="text-[0.75rem] leading-relaxed text-steel">{hint}</span>}
    </label>
  );
}

/**
 * Adim sembolu - hazir setten secim.
 *
 * Surec adimlarinin kendi ozgun sembolleri var (delta kanatli arac,
 * nisangah, katmanlar) ve bunlar hazir sette YOK. Liste yalnizca hazir
 * setten olusursa hicbiri secili gorunmuyor; yonetici bir sembole basip
 * fikrini degistirdiginde eskisine donmesinin yolu kalmiyordu. Bu yuzden
 * listede olmayan mevcut sembol basa "Mevcut" olarak ekleniyor.
 */
function IconPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const custom = value && !ICON_PRESETS.some((p) => p.path === value) ? value : null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {custom && (
        <button
          type="button"
          onClick={() => onChange(custom)}
          title="Mevcut sembol"
          aria-label="Mevcut sembol"
          aria-pressed
          className="grid h-8 w-8 place-items-center rounded border border-brand bg-brand text-void
                     outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4">
            <path
              d={custom}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}

      {custom && <span aria-hidden="true" className="mx-1 h-5 w-px bg-ash" />}

      {ICON_PRESETS.map((preset) => {
        const active = preset.path === value;
        return (
          <button
            key={preset.name}
            type="button"
            onClick={() => onChange(preset.path)}
            title={preset.name}
            aria-label={preset.name}
            aria-pressed={active}
            className={`grid h-8 w-8 place-items-center rounded border transition-colors
                        outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                          active
                            ? "border-brand bg-brand text-void"
                            : "border-ash bg-black/50 text-frost hover:border-frost/50"
                        }`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4">
              <path
                d={preset.path}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
