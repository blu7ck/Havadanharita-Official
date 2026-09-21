"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { CityDraft, ProjectDraft, ServiceOption } from "@/lib/content/city-draft";
import { emptyProject } from "@/lib/content/city-draft";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { saveCity, deleteCity } from "./actions";

/**
 * Saha duzenleme formu.
 *
 * Saha ve projeleri TEK formda: harita kartinda birlikte gorunuyorlar,
 * ayri ekranlara bolmek yoneticiyi ileri geri gezdirirdi.
 *
 * Koordinat alanlari serbest metin olarak tutulup kaydederken sayiya
 * cevriliyor - sayi input'u yazarken ara durumlari ("38.", "-") kabul
 * etmiyor ve imleci zipliyor.
 */
export function CityForm({
  initial,
  services,
}: {
  initial: CityDraft;
  services: ServiceOption[];
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<CityDraft>(initial);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const isNew = draft.id === null;
  const set = <K extends keyof CityDraft>(key: K, value: CityDraft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setSaved(false);
  };

  const patchProject = (index: number, patch: Partial<ProjectDraft>) => {
    setDraft((d) => ({
      ...d,
      projects: d.projects.map((p, i) => (i === index ? { ...p, ...patch } : p)),
    }));
    setSaved(false);
  };

  const moveProject = (from: number, to: number) => {
    if (to < 0 || to >= draft.projects.length) return;
    setDraft((d) => {
      const next = [...d.projects];
      [next[from], next[to]] = [next[to], next[from]];
      return { ...d, projects: next };
    });
    setSaved(false);
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await saveCity(draft);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSaved(true);
      if (isNew) router.replace(`/admin/sahalar/${result.id}`);
      else router.refresh();
    });
  }

  function remove() {
    if (!draft.id) return;
    const sure = window.confirm(
      `"${draft.name}" ve altındaki ${draft.projects.length} iş kalıcı olarak silinecek. Haritadan kaldırmak istiyorsanız silmek yerine Taslak'a alabilirsiniz. Devam edilsin mi?`
    );
    if (!sure) return;

    startTransition(async () => {
      try {
        await deleteCity(draft.id!);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Silinemedi.");
      }
    });
  }

  return (
    <form onSubmit={submit} className="pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <Link
            href="/admin/sahalar"
            className="text-[0.75rem] text-smoke transition-colors hover:text-brand
                       outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            ← Sahalar
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold text-paper">
            {isNew ? "Yeni saha" : draft.name || "Adsız saha"}
          </h1>
        </div>

        <label className="flex items-center gap-2.5 rounded-lg border border-ash bg-carbon/60 px-3.5 py-2.5">
          <input
            type="checkbox"
            checked={draft.published}
            onChange={(e) => set("published", e.target.checked)}
            className="h-4 w-4 accent-[#ffcd00]"
          />
          <span className="text-[0.8125rem] text-mist">Haritada görünsün</span>
        </label>
      </div>

      <div className="mt-8 flex flex-col gap-6">
        <section className="rounded-2xl border border-ash/70 bg-carbon/60 p-5">
          <h2 className="font-display text-[0.9375rem] font-semibold text-paper">Konum</h2>
          <p className="mt-1 text-[0.8125rem] leading-relaxed text-smoke">
            İşaretin haritada duracağı nokta. Koordinatı bilmiyorsanız Google Haritalar&apos;da
            noktaya sağ tıklayıp ilk satırdaki iki sayıyı kopyalayabilirsiniz.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field
              label="Şehir adı"
              value={draft.name}
              onChange={(v) =>
                setDraft((d) => {
                  setSaved(false);
                  return { ...d, name: v, slug: d.id === null ? slugify(v) : d.slug };
                })
              }
              placeholder="Gaziantep"
            />
            <Field
              label="Adres"
              value={draft.slug}
              onChange={(v) => set("slug", v)}
              placeholder="gaziantep"
              hint="Proje listesi filtresinde kullanılır: /projeler?sehir=gaziantep"
            />
            <Field
              label="Enlem"
              value={draft.lat}
              onChange={(v) => set("lat", v)}
              placeholder="37.0662"
            />
            <Field
              label="Boylam"
              value={draft.lon}
              onChange={(v) => set("lon", v)}
              placeholder="37.3833"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-ash/70 bg-carbon/60 p-5">
          <h2 className="font-display text-[0.9375rem] font-semibold text-paper">Yapılan işler</h2>
          <p className="mt-1 max-w-2xl text-[0.8125rem] leading-relaxed text-smoke">
            Haritada bu şehre tıklandığında açılan kartın içeriği. İşaretin sembolü ilk işin
            yöntemine göre belirlenir, o yüzden en temsil edici işi başa alın.
          </p>

          <div className="mt-4 flex flex-col gap-3">
            {draft.projects.map((project, i) => (
              <ProjectRow
                key={project.id ?? `yeni-${i}`}
                project={project}
                index={i}
                total={draft.projects.length}
                services={services}
                citySlug={draft.slug}
                onPatch={(patch) => patchProject(i, patch)}
                onMove={moveProject}
                onRemove={() => {
                  setDraft((d) => ({ ...d, projects: d.projects.filter((_, x) => x !== i) }));
                  setSaved(false);
                }}
              />
            ))}

            <button
              type="button"
              onClick={() => {
                setDraft((d) => ({ ...d, projects: [...d.projects, emptyProject()] }));
                setSaved(false);
              }}
              className="self-start rounded-lg border border-dashed border-ash px-3 py-2 text-[0.8125rem]
                         text-smoke transition-colors hover:border-brand/50 hover:text-paper
                         outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              + İş ekle
            </button>
          </div>
        </section>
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
              Kaydedildi — harita güncellendi.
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

function ProjectRow({
  project,
  index,
  total,
  services,
  citySlug,
  onPatch,
  onMove,
  onRemove,
}: {
  project: ProjectDraft;
  index: number;
  total: number;
  services: ServiceOption[];
  citySlug: string;
  onPatch: (patch: Partial<ProjectDraft>) => void;
  onMove: (from: number, to: number) => void;
  onRemove: () => void;
}) {
  return (
    <div className="rounded-xl border border-ash/60 bg-black/30 p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="telemetry text-brand">{String(index + 1).padStart(2, "0")}</span>

        <button
          type="button"
          aria-label="Yukarı taşı"
          disabled={index === 0}
          onClick={() => onMove(index, index - 1)}
          className="text-[0.625rem] text-steel transition-colors hover:text-brand disabled:opacity-30
                     outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          ▲
        </button>
        <button
          type="button"
          aria-label="Aşağı taşı"
          disabled={index === total - 1}
          onClick={() => onMove(index, index + 1)}
          className="text-[0.625rem] text-steel transition-colors hover:text-brand disabled:opacity-30
                     outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          ▼
        </button>

        <label className="ml-auto flex items-center gap-2">
          <input
            type="checkbox"
            checked={project.published}
            onChange={(e) => onPatch({ published: e.target.checked })}
            className="h-3.5 w-3.5 accent-[#ffcd00]"
          />
          <span className="text-[0.75rem] text-smoke">Görünsün</span>
        </label>

        <button
          type="button"
          aria-label="İşi sil"
          onClick={onRemove}
          className="text-[0.8125rem] text-steel transition-colors hover:text-red-300
                     outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          ✕
        </button>
      </div>

      <div className="flex flex-col gap-3">
        <Field
          label="Yapılan iş"
          value={project.title}
          onChange={(v) => onPatch({ title: v })}
          placeholder="Afet sonrası hasar tespit uçuşu"
        />

        <Field
          label="Sayfa adresi"
          value={project.slug}
          onChange={(v) => onPatch({ slug: v })}
          placeholder={citySlug ? `${citySlug}-...` : "sehir-is-adi"}
          hint="Boş bırakılırsa şehir adı ve iş başlığından üretilir. Adres: /projeler/<adres>"
        />

        <Field
          label="Özet"
          value={project.summary}
          onChange={(v) => onPatch({ summary: v })}
          placeholder="Tek cümlelik tanım"
          hint="Kartta ve arama sonucu açıklamasında görünür."
        />

        <label className="flex flex-col gap-1.5">
          <span className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-steel">
            Açıklama
          </span>
          <textarea
            value={project.description}
            onChange={(e) => onPatch({ description: e.target.value })}
            rows={5}
            placeholder="İşin ayrıntıları. Paragrafları boş satırla ayırın."
            className="w-full resize-y rounded-lg border border-ash bg-black/60 px-3 py-2 text-[0.875rem]
                       leading-relaxed text-paper outline-none transition-colors focus:border-brand/60
                       focus-visible:ring-2 focus-visible:ring-brand"
          />
          <span className="text-[0.75rem] leading-relaxed text-steel">
            Proje sayfasının gövdesi. Boş bırakılabilir; sayfa yine açılır.
          </span>
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-steel">
              Yöntem
            </span>
            <select
              value={project.serviceId ?? ""}
              onChange={(e) => onPatch({ serviceId: e.target.value || null })}
              className="rounded-lg border border-ash bg-black/60 px-3 py-2 text-[0.875rem] text-paper
                         outline-none transition-colors focus:border-brand/60
                         focus-visible:ring-2 focus-visible:ring-brand"
            >
              <option value="">— seçilmedi —</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} · {s.title}
                </option>
              ))}
            </select>
            <span className="text-[0.75rem] text-steel">Haritadaki işaretin sembolünü belirler.</span>
          </label>

          <Field
            label="Kurum"
            value={project.client}
            onChange={(v) => onPatch({ client: v })}
            placeholder="Örn: Büyükşehir Belediyesi"
            hint="Paylaşılamıyorsa boş bırakın."
          />

          <Field
            label="Yıl"
            value={project.year}
            onChange={(v) => onPatch({ year: v.replace(/\D/g, "").slice(0, 4) })}
            placeholder="2024"
          />

          <Field
            label="Ölçek"
            value={project.area}
            onChange={(v) => onPatch({ area: v })}
            placeholder="1.680 ha"
            hint="Serbest metin: hektar, kilometre hat, dönem sayısı…"
          />
        </div>

        <MediaUploader
          media={project.media}
          folder={`sahalar/${citySlug || "genel"}`}
          onChange={(media) => onPatch({ media })}
        />

        <CartaXField
          value={project.cartaxShare}
          onChange={(v) => onPatch({ cartaxShare: v })}
        />
      </div>
    </div>
  );
}

/**
 * CartaX gomme alani.
 *
 * Tek satir, serbest metin. Yoneticinin ne yapistirdigi onemli degil -
 * paylasim linki, CartaX'in urettigi tam <iframe> kodu ya da ciplak
 * kimlik; UUID'yi CartaXEmbed bileseni kendisi cikariyor ve adresi her
 * zaman CartaX kokunden kuruyor. Bu yuzden burada bicim dayatmiyoruz;
 * dogrulamayi kullanicinin sirtina yuklemek gereksiz surtunme olurdu.
 *
 * Kaydederken sunucu eylemi metinden kimligi cikarip YALNIZCA onu yaziyor
 * (bkz. sahalar/actions.ts); alan bir dahaki acilista kisalmis gorunur.
 */
function CartaXField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const hasValue = value.trim().length > 0;

  return (
    <div className="rounded-lg border border-ash/50 bg-black/30 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-steel">
          CartaX gömme kodu
        </span>
        <span className="text-[0.6875rem] text-steel">opsiyonel</span>
        {hasValue && (
          <span className="ml-auto rounded-full border border-brand/40 bg-brand/10 px-2 py-0.5
                           text-[0.625rem] font-medium uppercase tracking-[0.1em] text-brand">
            görüntüleyici açık
          </span>
        )}
      </div>

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paylaşım linki, gömme kodu veya kimlik"
        className="mt-2.5 w-full rounded border border-ash bg-black/60 px-2.5 py-1.5 text-[0.8125rem]
                   text-paper outline-none transition-colors focus:border-brand/60
                   focus-visible:ring-2 focus-visible:ring-brand"
      />

      <p className="mt-1.5 text-[0.75rem] leading-relaxed text-steel">
        CartaX&apos;te paylaşımı &ldquo;herkese açık + gömme açık&rdquo; yapıp buraya
        yapıştırın. Ne yapıştırdığınız önemli değil; link, kod veya kimlik olabilir.
        Boş bırakılırsa görüntüleyici çizilmez.
      </p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-steel">
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-ash bg-black/60 px-3 py-2 text-[0.875rem] text-paper
                   outline-none transition-colors focus:border-brand/60
                   focus-visible:ring-2 focus-visible:ring-brand"
      />
      {hint && <span className="text-[0.75rem] leading-relaxed text-steel">{hint}</span>}
    </label>
  );
}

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
