"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useTransition } from "react";
import type { ServiceDraft } from "@/lib/content/admin-services";
import { ICON_PRESETS } from "@/data/service-icons";
import { saveService, deleteService } from "./actions";
import { MediaField } from "./MediaField";

/**
 * Hizmet duzenleme formu.
 *
 * Tek bir taslak nesnesi uzerinde calisiyor ve kaydederken butunuyle
 * gonderiyor. Alan alan kaydetmek yerine bu secildi: hizmet metinleri
 * birbirine bagli (ozet, giris ve SSS ayni anlatinin parcalari), yarim
 * kaydedilmis bir hizmet siteye tutarsiz dusebilirdi.
 *
 * Bolumlerin sirasi sayfadaki sirayla ayni - yoneticinin duzenledigi
 * seyin nerede gorunecegini tahmin etmesi gerekmiyor.
 */
export function ServiceForm({ initial }: { initial: ServiceDraft }) {
  const router = useRouter();
  const [draft, setDraft] = useState<ServiceDraft>(initial);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const isNew = draft.id === null;
  const set = <K extends keyof ServiceDraft>(key: K, value: ServiceDraft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setSaved(false);
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await saveService(draft);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSaved(true);
      if (isNew) router.replace(`/admin/hizmetler/${result.id}`);
      else router.refresh();
    });
  }

  function remove() {
    if (!draft.id) return;
    const sure = window.confirm(
      `"${draft.title}" kalıcı olarak silinecek. Yayından kaldırmak istiyorsanız silmek yerine Taslak'a alabilirsiniz. Devam edilsin mi?`
    );
    if (!sure) return;

    startTransition(async () => {
      try {
        await deleteService(draft.id!);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Silinemedi.");
      }
    });
  }

  return (
    <form onSubmit={submit} className="pb-24">
      {/* ---- baslik seridi ---- */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <Link
            href="/admin/hizmetler"
            className="text-[0.75rem] text-smoke transition-colors hover:text-brand
                       outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            ← Hizmetler
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold text-paper">
            {isNew ? "Yeni hizmet" : draft.title || "Adsız hizmet"}
          </h1>
          {!isNew && (
            <Link
              href={`/hizmetler/${draft.slug}`}
              target="_blank"
              className="mt-1 inline-block text-[0.75rem] text-steel transition-colors hover:text-brand
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              /hizmetler/{draft.slug} ↗
            </Link>
          )}
        </div>

        <label className="flex items-center gap-2.5 rounded-lg border border-ash bg-carbon/60 px-3.5 py-2.5">
          <input
            type="checkbox"
            checked={draft.published}
            onChange={(e) => set("published", e.target.checked)}
            className="h-4 w-4 accent-[#ffcd00]"
          />
          <span className="text-[0.8125rem] text-mist">Yayında</span>
        </label>
      </div>

      <div className="mt-8 flex flex-col gap-6">
        {/* ---- kimlik ---- */}
        <Section
          title="Kimlik"
          hint="Adres ve kod. Yayına çıkmış bir hizmetin adresini değiştirmek eski bağlantıları kırar."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Başlık"
              value={draft.title}
              onChange={(v) => {
                setDraft((d) => ({
                  ...d,
                  title: v,
                  /* Adres yalnizca YENI kayitta baslikla birlikte
                     uretiliyor. Yayindaki bir hizmette otomatik
                     degistirmek, farkinda olmadan calisan baglantilari
                     kirmak demek. */
                  slug: d.id === null ? slugify(v) : d.slug,
                }));
                setSaved(false);
              }}
              placeholder="Hava LiDAR"
            />
            <Field
              label="Kod"
              value={draft.code}
              onChange={(v) => set("code", v.toUpperCase().slice(0, 6))}
              placeholder="LDR"
              hint="Haritada ve teknik etiketlerde görünen kısa kod."
            />
            <Field
              label="URL adresi"
              value={draft.slug}
              onChange={(v) => set("slug", v)}
              placeholder="hava-lidar"
              prefix="/hizmetler/"
              hint="Küçük harf, rakam ve tire."
            />
            <Field
              label="Vurgu cümlesi"
              value={draft.lead}
              onChange={(v) => set("lead", v)}
              placeholder="Ağaç örtüsü altındaki gerçek zemini görmek gerektiğinde başvurulan yöntem."
              hint="Başlığın hemen altındaki tek cümle."
            />
          </div>

          <Field
            className="mt-4"
            label="Özet"
            value={draft.summary}
            onChange={(v) => set("summary", v)}
            multiline
            rows={2}
            placeholder="Kartlarda ve arama sonuçlarında görünen tek cümlelik tanım."
            hint="Arama sonucundaki açıklama bu. 150–160 karakter civarı iyi çalışır."
          />
        </Section>

        {/* ---- sembol ---- */}
        <Section
          title="Harita sembolü"
          hint="Türkiye haritasındaki saha işaretleri ve altındaki yöntem lejantı bu sembolü kullanır."
        >
          <IconPicker value={draft.icon} onChange={(v) => set("icon", v)} />
        </Section>

        {/* ---- medya ---- */}
        <MediaField media={draft.media} slug={draft.slug} onChange={(m) => set("media", m)} />

        {/* ---- anlatim ---- */}
        <Section
          title="Anlatım"
          hint="Detay sayfasının gövdesi. Her paragraf ayrı kutu; ilk paragraf daha büyük punto ile çıkar."
        >
          <StringListEditor
            items={draft.intro}
            onChange={(v) => set("intro", v)}
            addLabel="Paragraf ekle"
            placeholder="Yöntemin ne olduğunu anlatan paragraf…"
            multiline
          />
        </Section>

        {/* ---- surec ---- */}
        <Section title="Süreç adımları" hint="Detay sayfasında numaralı akış olarak görünür.">
          <PairListEditor
            items={draft.steps}
            onChange={(v) => set("steps", v)}
            keys={["title", "body"]}
            labels={["Adım başlığı", "Açıklama"]}
            addLabel="Adım ekle"
            multilineSecond
          />
        </Section>

        {/* ---- kullanim ---- */}
        <Section
          title="Kullanım alanları"
          hint="İlk üçü hizmetler sayfasında da görünür; en ayırt edici olanları başa alın."
        >
          <StringListEditor
            items={draft.useCases}
            onChange={(v) => set("useCases", v)}
            addLabel="Kullanım alanı ekle"
            placeholder="Ormanlık ve makilik arazide zemin modeli çıkarma"
          />
        </Section>

        {/* ---- ciktilar ---- */}
        <Section title="Teslim edilenler" hint="Detay sayfasının yan panelinde etiket olarak çıkar.">
          <StringListEditor
            items={draft.outputs}
            onChange={(v) => set("outputs", v)}
            addLabel="Çıktı ekle"
            placeholder="Sınıflandırılmış nokta bulutu (LAS/LAZ)"
          />
        </Section>

        {/* ---- teknik ---- */}
        <Section
          title="Teknik değerler"
          hint="Öne çıkan ölçü hem hizmetler sayfasında hem yan panelin başında görünür."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Öne çıkan ölçü — başlık"
              value={draft.spec.label}
              onChange={(v) => set("spec", { ...draft.spec, label: v })}
              placeholder="Nokta yoğunluğu"
            />
            <Field
              label="Öne çıkan ölçü — değer"
              value={draft.spec.value}
              onChange={(v) => set("spec", { ...draft.spec, value: v })}
              placeholder="100–300 nokta/m²"
            />
          </div>

          <div className="mt-5">
            <span className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-steel">
              Ayrıntı tablosu
            </span>
            <p className="mb-3 mt-1 text-[0.75rem] text-steel">
              Öne çıkan ölçüyle aynı başlığı yazarsanız tabloda ikinci kez görünmez.
            </p>
            <PairListEditor
              items={draft.details}
              onChange={(v) => set("details", v)}
              keys={["label", "value"]}
              labels={["Başlık", "Değer"]}
              addLabel="Satır ekle"
            />
          </div>
        </Section>

        {/* ---- sss ---- */}
        <Section
          title="Sık sorulanlar"
          hint="Arama motorlarına yapılandırılmış veri (FAQPage) olarak da gönderilir; üretken aramanın en çok alıntıladığı bölüm burası."
        >
          <PairListEditor
            items={draft.faq}
            onChange={(v) => set("faq", v)}
            keys={["q", "a"]}
            labels={["Soru", "Cevap"]}
            addLabel="Soru ekle"
            multilineSecond
          />
        </Section>
      </div>

      {/* ---- kaydetme seridi ---- */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ash/60 bg-black/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-6 py-3">
          {error && (
            <p role="alert" className="min-w-0 flex-1 truncate text-[0.8125rem] text-red-300">
              {error}
            </p>
          )}
          {!error && saved && (
            <p role="status" className="min-w-0 flex-1 text-[0.8125rem] text-brand">
              Kaydedildi — site güncellendi.
            </p>
          )}
          {!error && !saved && <span className="flex-1" />}

          {!isNew && (
            <button
              type="button"
              onClick={remove}
              disabled={pending}
              className="rounded-lg border border-ash px-3.5 py-2.5 text-[0.8125rem] text-steel
                         transition-colors hover:border-red-500/50 hover:text-red-300 disabled:opacity-60
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Sil
            </button>
          )}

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

/* ------------------------------------------------------------------ parca */

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-ash/70 bg-carbon/60 p-5">
      <h2 className="font-display text-[0.9375rem] font-semibold text-paper">{title}</h2>
      {hint && <p className="mt-1 max-w-2xl text-[0.8125rem] leading-relaxed text-smoke">{hint}</p>}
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
  placeholder,
  hint,
  prefix,
  multiline,
  rows = 3,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
  prefix?: string;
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
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className={`${inputClass} resize-y`}
        />
      ) : prefix ? (
        <span className="flex items-center rounded-lg border border-ash bg-black/60 pl-3 focus-within:border-brand/60">
          <span className="shrink-0 text-[0.8125rem] text-steel">{prefix}</span>
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-transparent px-1 py-2 text-[0.875rem] text-paper outline-none"
          />
        </span>
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={inputClass}
        />
      )}
      {hint && <span className="text-[0.75rem] leading-relaxed text-steel">{hint}</span>}
    </label>
  );
}

function RowControls({
  index,
  total,
  onMove,
  onRemove,
}: {
  index: number;
  total: number;
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <div className="flex shrink-0 flex-col items-center gap-0.5 pt-1">
      <button
        type="button"
        aria-label="Yukarı taşı"
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
        className="text-[0.5rem] text-steel transition-colors hover:text-brand disabled:opacity-30
                   outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        ▲
      </button>
      <span className="telemetry text-[0.625rem] text-steel">{index + 1}</span>
      <button
        type="button"
        aria-label="Aşağı taşı"
        disabled={index === total - 1}
        onClick={() => onMove(index, index + 1)}
        className="text-[0.5rem] text-steel transition-colors hover:text-brand disabled:opacity-30
                   outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        ▼
      </button>
      <button
        type="button"
        aria-label="Satırı sil"
        onClick={() => onRemove(index)}
        className="mt-1 text-[0.75rem] text-steel transition-colors hover:text-red-300
                   outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        ✕
      </button>
    </div>
  );
}

function reorder<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

function StringListEditor({
  items,
  onChange,
  addLabel,
  placeholder,
  multiline = false,
}: {
  items: string[];
  onChange: (v: string[]) => void;
  addLabel: string;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      {items.map((item, i) => (
        <div key={i} className="flex gap-2">
          <RowControls
            index={i}
            total={items.length}
            onMove={(from, to) => onChange(reorder(items, from, to))}
            onRemove={(index) => onChange(items.filter((_, x) => x !== index))}
          />
          {multiline ? (
            <textarea
              value={item}
              rows={4}
              placeholder={placeholder}
              onChange={(e) => onChange(items.map((x, x2) => (x2 === i ? e.target.value : x)))}
              className={`${inputClass} resize-y`}
            />
          ) : (
            <input
              value={item}
              placeholder={placeholder}
              onChange={(e) => onChange(items.map((x, x2) => (x2 === i ? e.target.value : x)))}
              className={inputClass}
            />
          )}
        </div>
      ))}

      <AddButton label={addLabel} onClick={() => onChange([...items, ""])} />
    </div>
  );
}

function PairListEditor<K extends string>({
  items,
  onChange,
  keys,
  labels,
  addLabel,
  multilineSecond = false,
}: {
  items: Record<K, string>[];
  onChange: (v: Record<K, string>[]) => void;
  keys: [K, K];
  labels: [string, string];
  addLabel: string;
  multilineSecond?: boolean;
}) {
  const patch = (index: number, key: K, value: string) =>
    onChange(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)));

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, i) => (
        <div key={i} className="flex gap-2 rounded-lg border border-ash/50 bg-black/30 p-2.5">
          <RowControls
            index={i}
            total={items.length}
            onMove={(from, to) => onChange(reorder(items, from, to))}
            onRemove={(index) => onChange(items.filter((_, x) => x !== index))}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <input
              value={item[keys[0]]}
              placeholder={labels[0]}
              onChange={(e) => patch(i, keys[0], e.target.value)}
              className={inputClass}
            />
            {multilineSecond ? (
              <textarea
                value={item[keys[1]]}
                rows={3}
                placeholder={labels[1]}
                onChange={(e) => patch(i, keys[1], e.target.value)}
                className={`${inputClass} resize-y`}
              />
            ) : (
              <input
                value={item[keys[1]]}
                placeholder={labels[1]}
                onChange={(e) => patch(i, keys[1], e.target.value)}
                className={inputClass}
              />
            )}
          </div>
        </div>
      ))}

      <AddButton
        label={addLabel}
        onClick={() =>
          onChange([...items, { [keys[0]]: "", [keys[1]]: "" } as Record<K, string>])
        }
      />
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="self-start rounded-lg border border-dashed border-ash px-3 py-2 text-[0.8125rem] text-smoke
                 transition-colors hover:border-brand/50 hover:text-paper
                 outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      + {label}
    </button>
  );
}

function IconPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [custom, setCustom] = useState(false);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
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
              className={`grid h-11 w-11 place-items-center rounded-lg border transition-colors
                          outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                            active
                              ? "border-brand bg-brand text-void"
                              : "border-ash bg-black/50 text-frost hover:border-frost/50"
                          }`}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5">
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

      <button
        type="button"
        onClick={() => setCustom((c) => !c)}
        className="mt-3 text-[0.75rem] text-steel transition-colors hover:text-brand
                   outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        {custom ? "Hazır sembollere dön" : "Listede yok — kendi sembolümü gireceğim"}
      </button>

      {custom && (
        <div className="mt-3 flex items-start gap-3">
          <span
            aria-hidden="true"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-frost/20 bg-black/60 text-frost"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5">
              <path
                d={value || "M12 8v8 M8 12h8"}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <Field
            label="SVG path (24×24 viewBox)"
            value={value}
            onChange={onChange}
            placeholder="M12 2v5 M12 7 4 20 …"
            hint="Yalnızca çizgi (stroke) sembolü kullanın; dolgulu ikonlar küçük boyutta okunmuyor."
            className="flex-1"
          />
        </div>
      )}
    </div>
  );
}

/* Turkce karakterleri once esliyoruz: "İ".toLowerCase() JS'te birlesik
   noktali bir harf uretiyor ve adres bozuluyor. */
const TR_MAP: Record<string, string> = {
  ç: "c", Ç: "c", ğ: "g", Ğ: "g", ı: "i", I: "i", İ: "i",
  ö: "o", Ö: "o", ş: "s", Ş: "s", ü: "u", Ü: "u",
};

function slugify(input: string): string {
  return input
    .replace(/[çÇğĞıIİöÖşŞüÜ]/g, (ch) => TR_MAP[ch] ?? ch)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
