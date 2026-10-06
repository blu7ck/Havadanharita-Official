"use client";

import { useState, useTransition } from "react";
import type { PartnerDraft } from "@/data/partners";
import { emptyPartnerDraft } from "@/data/partners";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { deletePartner, savePartner } from "./actions";

export function PartnerManager({ initial }: { initial: PartnerDraft[] }) {
  const [partners, setPartners] = useState(initial);
  const nextOrder = Math.max(0, ...partners.map((partner) => partner.sortOrder)) + 10;

  return (
    <div className="mt-8 flex flex-col gap-5">
      <PartnerForm
        key={`new-${partners.length}`}
        initial={{ ...emptyPartnerDraft(), sortOrder: nextOrder }}
        onSaved={(partner) =>
          setPartners((current) => {
            const next = current.some((item) => item.id === partner.id)
              ? current.map((item) => (item.id === partner.id ? partner : item))
              : [...current, partner];
            return next.sort((a, b) => a.sortOrder - b.sortOrder);
          })
        }
      />
      {partners.map((partner) => (
        <PartnerForm
          key={partner.id}
          initial={partner}
          onSaved={(updated) =>
            setPartners((current) =>
              current
                .map((item) => (item.id === updated.id ? updated : item))
                .sort((a, b) => a.sortOrder - b.sortOrder)
            )
          }
          onDeleted={(id) => setPartners((current) => current.filter((item) => item.id !== id))}
        />
      ))}
    </div>
  );
}

function PartnerForm({
  initial,
  onSaved,
  onDeleted,
}: {
  initial: PartnerDraft;
  onSaved: (partner: PartnerDraft) => void;
  onDeleted?: (id: string) => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  const isNew = draft.id === null;

  const set = <K extends keyof PartnerDraft>(key: K, value: PartnerDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await savePartner(draft);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const updated = { ...draft, id: result.id };
      setSaved(true);
      onSaved(updated);
    });
  }

  function remove() {
    if (!draft.id || !window.confirm(`“${draft.name}” referansı kalıcı olarak silinsin mi?`))
      return;
    setError(null);
    startTransition(async () => {
      try {
        await deletePartner(draft.id!);
        onDeleted?.(draft.id!);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Referans silinemedi.");
      }
    });
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-ash/70 bg-carbon/60 p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[1.0625rem] font-semibold text-paper">
          {isNew ? "Yeni referans" : draft.name}
        </h2>
        <div className="flex flex-wrap gap-4">
          <Toggle
            checked={draft.published}
            onChange={(value) => set("published", value)}
            label="Yayında"
          />
          <Toggle
            checked={draft.featured}
            onChange={(value) => set("featured", value)}
            label="Ana sayfada göster"
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Kurum adı" value={draft.name} onChange={(value) => set("name", value)} />
        <Field
          label="Web sitesi"
          value={draft.website}
          onChange={(value) => set("website", value)}
          placeholder="https://..."
        />
      </div>

      <div className="mt-4">
        <MediaUploader
          media={{ kind: "image", src: draft.logoSrc, poster: "", alt: draft.name }}
          folder={`referanslar/${draft.id ?? "yeni"}`}
          allowedKinds={["image"]}
          showAlt={false}
          optional={false}
          onChange={(media) => set("logoSrc", media.src)}
        />
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Field
            label="Logo genişliği (oran için)"
            type="number"
            value={String(draft.logoWidth)}
            onChange={(value) => set("logoWidth", Number(value))}
          />
          <Field
            label="Logo yüksekliği (oran için)"
            type="number"
            value={String(draft.logoHeight)}
            onChange={(value) => set("logoHeight", Number(value))}
          />
        </div>
      </div>

      <Field
        className="mt-4"
        label="Açıklama"
        value={draft.role}
        onChange={(value) => set("role", value)}
        multiline
      />

      <details className="mt-4 rounded-lg border border-ash/50 p-3">
        <summary className="cursor-pointer text-[0.8125rem] text-mist">
          İsteğe bağlı hizmet ve ürün bilgileri
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field
            label="Hizmet adresi"
            value={draft.serviceSlug}
            onChange={(value) => set("serviceSlug", value)}
            placeholder="yazilim"
          />
          <Field
            label="Ürün adı"
            value={draft.productName}
            onChange={(value) => set("productName", value)}
          />
          <Field
            label="Ürün adresi"
            value={draft.productUrl}
            onChange={(value) => set("productUrl", value)}
            placeholder="https://..."
          />
          <Field
            label="Ürün açıklaması"
            value={draft.productDescription}
            onChange={(value) => set("productDescription", value)}
            multiline
          />
        </div>
      </details>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field
          label="Sıralama (küçük önce)"
          type="number"
          value={String(draft.sortOrder)}
          onChange={(value) => set("sortOrder", Number(value))}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-ash/50 pt-4">
        {error && <p role="alert" className="mr-auto text-[0.8125rem] text-red-300">{error}</p>}
        {!error && saved && <p role="status" className="mr-auto text-[0.8125rem] text-brand">Kaydedildi.</p>}
        {!error && !saved && <span className="mr-auto" />}
        {onDeleted && (
          <button
            type="button"
            onClick={remove}
            disabled={pending}
            className="rounded-lg border border-ash px-3.5 py-2 text-[0.8125rem] text-steel hover:border-red-500/50 hover:text-red-300 disabled:opacity-60"
          >
            Sil
          </button>
        )}
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-brand px-4 py-2 font-display text-[0.75rem] font-bold uppercase tracking-[0.14em] text-void hover:bg-brand-bright disabled:opacity-60"
        >
          {pending ? "Kaydediliyor…" : isNew ? "Referans ekle" : "Kaydet"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  type = "text",
  className = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  type?: string;
  className?: string;
}) {
  const classes =
    "mt-1.5 w-full rounded-lg border border-ash bg-black/50 px-3 py-2 text-[0.8125rem] text-paper outline-none focus:border-brand/60 focus-visible:ring-2 focus-visible:ring-brand";
  return (
    <label className={`block text-[0.75rem] text-smoke ${className}`}>
      {label}
      {multiline ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          rows={3}
          className={classes}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={classes}
        />
      )}
    </label>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex items-center gap-2 text-[0.75rem] text-mist">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 accent-[#ffcd00]"
      />
      {label}
    </label>
  );
}
