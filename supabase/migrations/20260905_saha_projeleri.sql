-- ============================================================================
-- Havadan Harita — saha (sehir) ve proje semasi
--
-- Supabase panelinde: SQL Editor > New query > yapistir > Run.
-- Tekrar calistirilabilir.
--
-- Dosya adi zaman damgali: projede paralel calisan iki oturum var, sirali
-- numara (0002, 0003...) ikisinin ayni numarayi kapmasina acik. Supabase
-- CLI konvansiyonu da bu.
--
-- Tasarim notu — neden burada jsonb DEGIL de ayri tablo?
-- `services` icindeki adim/SSS listeleri tek formda birlikte kaydedilen
-- sirali metinlerdi, jsonb dogru secimdi. Projeler ise farkli: kendi
-- basina sorgulanan kayitlar ("bu yontemin kullanildigi sahalar",
-- "toplam is sayisi") ve ileride kendi sayfalarina cikacaklar. Iliskisel
-- durmalari gerekiyor.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Sahalar (harita uzerindeki tiklanabilir sehirler)
-- ---------------------------------------------------------------------------
create table if not exists public.cities (
  id          uuid primary key default gen_random_uuid(),

  -- Derin baglanti parcasi: /projeler#gaziantep
  slug        text not null unique,

  name        text not null,
  lat         double precision not null,
  lon         double precision not null,

  sort_order  integer not null default 0,
  published   boolean not null default true,

  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists cities_sort_idx on public.cities (sort_order, created_at);

drop trigger if exists cities_touch on public.cities;
create trigger cities_touch
  before update on public.cities
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Projeler
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),

  city_id     uuid not null references public.cities(id) on delete cascade,

  -- Hangi yontemle yapildi. Hizmet silinirse proje kalmali, sadece
  -- yontem baglantisi kopmali - bu yuzden set null.
  service_id  uuid references public.services(id) on delete set null,

  title       text not null,

  -- Isi yaptiran kurum. Bos kalabilir: her isin adi paylasilamiyor.
  client      text not null default '',

  year        integer,

  -- Isin olcegi, serbest metin: "1.240 ha", "72 km hat", "14 dönem"
  area        text not null default '',

  -- OPSIYONEL. null = medya yok; kart o zaman yalnizca metin gosteriyor.
  -- {kind, src, poster?, alt}
  media       jsonb,

  sort_order  integer not null default 0,
  published   boolean not null default true,

  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists projects_city_idx on public.projects (city_id, sort_order);
create index if not exists projects_service_idx on public.projects (service_id);

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch
  before update on public.projects
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Erisim kurallari
--
-- `services` ile ayni desen: yayin filtresi veritabaninda duruyor, site
-- kodunda degil. Taslak bir sahanin haritaya dusmesi mumkun degil.
-- ---------------------------------------------------------------------------
alter table public.cities enable row level security;
alter table public.projects enable row level security;

drop policy if exists "cities: yayindakiler herkese acik" on public.cities;
create policy "cities: yayindakiler herkese acik"
  on public.cities for select using (published = true);

drop policy if exists "cities: yonetici hepsini gorur" on public.cities;
create policy "cities: yonetici hepsini gorur"
  on public.cities for select to authenticated using (public.is_admin());

drop policy if exists "cities: yonetici yazar" on public.cities;
create policy "cities: yonetici yazar"
  on public.cities for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Proje, bagli oldugu saha yayindaysa ve kendisi yayindaysa gorunur.
-- Sahayi yayindan kaldirmak projelerini de gizler; iki yerde ayri ayri
-- kapatmak gerekmiyor.
drop policy if exists "projects: yayindakiler herkese acik" on public.projects;
create policy "projects: yayindakiler herkese acik"
  on public.projects for select
  using (
    published = true
    and exists (select 1 from public.cities c where c.id = city_id and c.published = true)
  );

drop policy if exists "projects: yonetici hepsini gorur" on public.projects;
create policy "projects: yonetici hepsini gorur"
  on public.projects for select to authenticated using (public.is_admin());

drop policy if exists "projects: yonetici yazar" on public.projects;
create policy "projects: yonetici yazar"
  on public.projects for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
