-- ============================================================================
-- Havadan Harita — iletisim formu talepleri
--
-- Supabase panelinde: SQL Editor > New query > yapistir > Run.
-- Tekrar calistirilabilir.
--
-- Neden veritabani: form doldurulunca once BURAYA yaziliyor, mail
-- bildirimi ondan sonra gonderiliyor. Mail saglayicisi cevap vermezse
-- ya da anahtar suresi dolarsa talep yine de duruyor - musteriden gelen
-- bir istegin bir servisin uptime'ina bagli olmasi kabul edilemez.
--
-- Tablo YALNIZCA sunucu tarafindan yaziliyor: form bir Server Action
-- cagiriyor, tarayici bu tabloya dogrudan erisemiyor.
-- ============================================================================

create table if not exists public.talepler (
  id          uuid primary key default gen_random_uuid(),

  ad          text not null,
  kurum       text not null default '',
  eposta      text not null,
  telefon     text not null default '',
  mesaj       text not null default '',

  -- Panelde "okundu" isaretlemek icin; varsayilan olarak yeni.
  okundu      boolean not null default false,

  -- Nereden geldigi: ileride birden fazla form olursa ayirt etmek icin.
  kaynak      text not null default 'iletisim',

  created_at  timestamptz not null default now()
);

create index if not exists talepler_created_idx
  on public.talepler (created_at desc);

alter table public.talepler enable row level security;

-- ---------------------------------------------------------------------------
-- RLS: bu tabloda ANON HIC BIR SEY YAPAMAZ.
--
-- Ne okuma ne yazma. Yazma sunucu eyleminden, oturum acmis yoneticinin
-- degil ANON anahtarla ama `talepler: form yazar` politikasiyla
-- yapiliyor - asagida gerekcesi var.
--
-- Okuma yalnizca yoneticide: talepler kisisel veri (ad, e-posta,
-- telefon) ve herkese acik bir tabloda durmalari dogrudan ifsa olurdu.
-- ---------------------------------------------------------------------------

drop policy if exists "talepler: yonetici okur" on public.talepler;
create policy "talepler: yonetici okur"
  on public.talepler for select to authenticated
  using (public.is_admin());

drop policy if exists "talepler: yonetici gunceller" on public.talepler;
create policy "talepler: yonetici gunceller"
  on public.talepler for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "talepler: yonetici siler" on public.talepler;
create policy "talepler: yonetici siler"
  on public.talepler for delete to authenticated
  using (public.is_admin());

-- Formu dolduran kisi oturum acmis degil; ekleme izni anon rolde olmak
-- zorunda. Yalnizca INSERT: ekledigi kaydi geri okuyamiyor, baskasinin
-- kaydini goremiyor, degistiremiyor.
drop policy if exists "talepler: form yazar" on public.talepler;
create policy "talepler: form yazar"
  on public.talepler for insert to anon
  with check (true);

comment on table public.talepler is
  'Iletisim formundan gelen teklif talepleri. Anon yalnizca ekleyebilir; okuma ve degistirme yoneticide.';
