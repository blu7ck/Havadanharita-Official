import { unstable_cache } from "next/cache";
import type { Service, ServiceMedia } from "@/data/service-types";
import { services as seedServices } from "@/data/services";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";

/**
 * Hizmet iceriginin okuma katmani.
 *
 * Iki sey ayni anda dogru olmali:
 *
 * 1) Icerik panelden yonetilebilmeli (Supabase).
 * 2) Sayfalar STATIK kalmali. Veriyi veritabanina tasiyip her istekte
 *    sorgu atmaya baslarsak, kurdugumuz SEO yapisi ve sayfa hizi zarar
 *    gorur. Bu yuzden sorgu `unstable_cache` icinde etiketli olarak
 *    tutuluyor; panelden kaydete basildiginda sunucu eylemi ayni etiketi
 *    tazeliyor (bkz. app/admin/hizmetler/actions.ts).
 *
 * `unstable_cache`, Next 16'da `use cache` ile degistirilmis durumda; ama
 * `use cache` yalnizca `cacheComponents: true` ile calisiyor ve o bayrak
 * uygulamanin tamamini (PPR + <Activity> ile korunan gezinme durumu)
 * etkiliyor. Acilis sayfasindaki WebGL sahnesi icin bu ciddi bir risk,
 * o yuzden simdilik desteklenen eski API'de kaliniyor.
 *
 * Supabase tanimli degilse veya sorgu basarisiz olursa src/data
 * altindaki dosyalara duser. Boylece kurulum yarim kalsa bile site
 * ayakta kalir. BOS tablo bu kapsamda degil: bos liste gecerli bir
 * cevaptir ve oldugu gibi doner.
 */

export const SERVICES_TAG = "services";

type ServiceRow = {
  slug: string;
  code: string;
  title: string;
  summary: string | null;
  lead: string | null;
  intro: unknown;
  steps: unknown;
  use_cases: unknown;
  outputs: unknown;
  spec: unknown;
  details: unknown;
  faq: unknown;
  icon: string | null;
  media: unknown;
  show_in_legend?: boolean | null;
};

const BASE_SELECT =
  "slug, code, title, summary, lead, intro, steps, use_cases, outputs, spec, details, faq, icon, media";

/* show_in_legend sonradan eklenen bir kolon (20260906_acilis_icerigi.sql).
   Migration henuz calistirilmamis bir veritabaninda bu kolonu istemek
   sorgunun tamamini dusurur ve site yerel yedege duserdi - yani bir
   panel ozelligi yuzunden butun icerik gorunmez olurdu. Bu yuzden once
   genis sorgu deneniyor, kolon yoksa dar sorguya geri donuluyor. */
const SELECT = BASE_SELECT + ", show_in_legend";

/* jsonb alanlari veritabanindan serbest bicimde gelebiliyor (elle
   duzenlenmis bir kayit, yarim kalmis bir form). Sayfalar bu veriyi
   dogrudan render ettigi icin her alan burada bicime zorlaniyor -
   tek bir bozuk kayit sayfayi dusurmemeli. */
const asStringList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

const asPairList = <K extends string>(v: unknown, a: K, b: K) =>
  Array.isArray(v)
    ? v
        .filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null)
        .map((x) => ({ [a]: String(x[a] ?? ""), [b]: String(x[b] ?? "") }) as Record<K, string>)
    : [];

function asMedia(v: unknown): ServiceMedia {
  const o = (typeof v === "object" && v !== null ? v : {}) as Record<string, unknown>;
  const src = typeof o.src === "string" && o.src.trim() ? o.src : undefined;
  const poster = typeof o.poster === "string" && o.poster.trim() ? o.poster : undefined;
  return {
    kind: o.kind === "video" ? "video" : "image",
    src,
    poster,
    alt: typeof o.alt === "string" ? o.alt : "",
  };
}

function rowToService(row: ServiceRow): Service {
  const spec = (typeof row.spec === "object" && row.spec !== null ? row.spec : {}) as Record<
    string,
    unknown
  >;

  return {
    slug: row.slug,
    code: row.code,
    title: row.title,
    summary: row.summary ?? "",
    lead: row.lead ?? "",
    intro: asStringList(row.intro),
    steps: asPairList(row.steps, "title", "body") as Service["steps"],
    useCases: asStringList(row.use_cases),
    outputs: asStringList(row.outputs),
    spec: { label: String(spec.label ?? ""), value: String(spec.value ?? "") },
    details: asPairList(row.details, "label", "value") as Service["details"],
    faq: asPairList(row.faq, "q", "a") as Service["faq"],
    icon: row.icon ?? "",
    media: asMedia(row.media),
    /* Kolon yoksa (eski veritabani) veya null ise gorunur sayiliyor. */
    showInLegend: row.show_in_legend !== false,
  };
}

async function fetchServices(): Promise<Service[]> {
  if (!isSupabaseConfigured) return seedServices;

  const supabase = createPublicClient();
  const run = (select: string) =>
    supabase
      .from("services")
      .select(select)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

  let { data, error } = await run(SELECT);
  if (error && error.message.includes("show_in_legend")) {
    ({ data, error } = await run(BASE_SELECT));
  }

  /* Yedege YALNIZCA ariza halinde dusuluyor - bos sonuc ariza degil.
     Ayrintili gerekce: content/cities.ts. Ozeti: bos tabloyu yedege
     dusurmek, panelden silinen ya da yayindan kaldirilan icerigin
     yerine koddaki eski metinlerin gecmesi demekti. */
  if (error) {
    console.error("[icerik] hizmetler okunamadi, yerel yedege dusuldu:", error.message);
    return seedServices;
  }

  /* Cift donusum: select dizesi calisma aninda secildigi icin
     supabase-js satir tipini cikaramiyor ve GenericStringError[]
     donuyor. Bicim zaten rowToService icinde zorlaniyor. */
  return ((data ?? []) as unknown as ServiceRow[]).map(rowToService);
}

/** Yayindaki hizmetler, sirali. Sayfalarin tamami bunu kullaniyor. */
/* Anahtardaki surum: onbellekte DURAN kayitlar eski bicimde olabilir
   (showInLegend alani olmayan). Anahtari degistirmek onlari gecersiz
   kiliyor - alan eksikliginden kaynaklanan bir cokme yasandi, tekrari
   olmasin. */
export const getServices = unstable_cache(fetchServices, ["services:list:v2"], {
  tags: [SERVICES_TAG],
});

export async function getServiceBySlug(slug: string): Promise<Service | undefined> {
  const all = await getServices();
  return all.find((s) => s.slug === slug);
}
