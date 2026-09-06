-- ============================================================================
-- Havadan Harita — acilis sayfasi metinleri
--
-- Supabase panelinde: SQL Editor > New query > yapistir > Run.
-- Tekrar calistirilabilir.
--
-- Neden TEK SATIRLIK bir tablo?
-- Bu metinler bir liste degil, sayfanin sabit alanlari. Anahtar-deger
-- tablosu (key/value) esnek gorunur ama her alani ayri satir yapip
-- sorgulari ve formu gereksiz yere karmasiklastirir; ustelik hangi
-- anahtarlarin var oldugu semadan okunamaz hale gelir. Tek satir +
-- adlandirilmis kolonlar hem tip guvenli hem de okunur.
--
-- `id smallint check (id = 1)`: tabloda ikinci bir satir olusmasi
-- veritabani seviyesinde engelleniyor.
-- ============================================================================

create table if not exists public.landing_content (
  id                    smallint primary key default 1 check (id = 1),

  -- Acilis bandi
  hero_eyebrow          text not null default '',
  hero_steps            jsonb not null default '[]'::jsonb,   -- {icon,title,body}[]
  partner_note          text not null default '',
  partner_link_label    text not null default '',

  -- Harita sahnesi
  map_eyebrow           text not null default '',
  map_heading           text not null default '',
  -- {sehir} ve {is} yer tutuculari gercek sayilarla degistiriliyor
  map_hint              text not null default '',
  legend_title          text not null default '',
  legend_note           text not null default '',
  legend_link_label     text not null default '',

  -- Kapanis / hakkimizda
  about_eyebrow         text not null default '',
  about_heading         text not null default '',
  about_heading_accent  text not null default '',
  about_body            text not null default '',

  updated_at            timestamptz not null default now()
);

drop trigger if exists landing_content_touch on public.landing_content;
create trigger landing_content_touch
  before update on public.landing_content
  for each row execute function public.touch_updated_at();

alter table public.landing_content enable row level security;

-- Acilis metinleri herkese acik icerik; taslak kavrami yok.
drop policy if exists "landing: herkes okur" on public.landing_content;
create policy "landing: herkes okur"
  on public.landing_content for select using (true);

drop policy if exists "landing: yonetici yazar" on public.landing_content;
create policy "landing: yonetici yazar"
  on public.landing_content for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Haritadaki yontem lejantinda gorunurluk
--
-- `published`ten AYRI bir alan: bir hizmetin kendi sayfasi yayinda olup
-- haritanin altindaki lejantta yer almamasi mesru bir istek (lejant on
-- kalem tasidiginda okunmaz hale geliyor). Siralama zaten sort_order.
-- ---------------------------------------------------------------------------
alter table public.services
  add column if not exists show_in_legend boolean not null default true;

comment on column public.services.show_in_legend is
  'Ana sayfadaki harita lejantinda gorunsun mu. Hizmet sayfasinin yayin durumundan bagimsiz.';
