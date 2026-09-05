-- ============================================================================
-- Havadan Harita — icerik semasi
--
-- Supabase panelinde: SQL Editor > New query > bu dosyanin tamamini yapistir
-- > Run. Tekrar calistirilabilir (idempotent), iki kere calistirmak zarar
-- vermez.
--
-- Tasarim notu — neden jsonb?
-- steps / faq / details / intro gibi alanlar ayri tablolar yerine jsonb
-- olarak tutuluyor. Bunlar sirali listeler ve HER ZAMAN tek bir formda,
-- hizmetin butunuyle birlikte kaydediliyor. Ayri tablo yapmak; join,
-- siralama kolonu ve her kayitta transaction yonetimi getirir, karsiliginda
-- hicbir sorgu kazanci vermez - "tum hizmetlerin adimlarini" sorgulayan bir
-- ekran yok. Tek kiracili bir tanitim katalogunda dogru denge bu.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Yoneticiler
--
-- Supabase Auth "bu kisi kim" sorusunu cevapliyor; bu tablo "bu kisi yonetici
-- mi" sorusunu. Ikisi bilincli olarak ayri: Auth'a kayitli olmak tek basina
-- hicbir yetki vermiyor, kayit buraya elle eklenmeden panele girilemiyor.
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- Yonetici yalnizca kendi kaydini gorebilir; tabloyu kimse yazamaz.
-- Yeni yonetici eklemek Supabase panelinden (service_role) yapilir -
-- panelin kendisi yonetici uretemez.
drop policy if exists "admins: kendi kaydini gorur" on public.admins;
create policy "admins: kendi kaydini gorur"
  on public.admins for select
  using (user_id = auth.uid());

-- security definer: RLS'e takilmadan admins tablosuna bakabilmesi icin.
-- search_path sabitleniyor - definer fonksiyonlarda bu bir guvenlik sarti.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- updated_at tetikleyicisi
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Hizmetler
-- ---------------------------------------------------------------------------
create table if not exists public.services (
  id          uuid primary key default gen_random_uuid(),

  -- URL parcasi: /hizmetler/<slug>. Degistirmek eski baglantiyi kirar,
  -- panelde bu konuda uyari veriliyor.
  slug        text not null unique,

  -- Haritada ve teknik etiketlerde gorunen uc harfli kod
  code        text not null,

  title       text not null,
  summary     text not null default '',
  lead        text not null default '',

  intro       jsonb not null default '[]'::jsonb,  -- string[]
  steps       jsonb not null default '[]'::jsonb,  -- {title, body}[]
  use_cases   jsonb not null default '[]'::jsonb,  -- string[]
  outputs     jsonb not null default '[]'::jsonb,  -- string[]
  spec        jsonb not null default '{"label":"","value":""}'::jsonb,
  details     jsonb not null default '[]'::jsonb,  -- {label, value}[]
  faq         jsonb not null default '[]'::jsonb,  -- {q, a}[]

  -- 24x24 viewBox icinde SVG path. Haritadaki isaret ve lejant bunu
  -- kullaniyor; panelde hazir sembollerden secilebiliyor.
  icon        text not null default '',

  -- {kind: "image"|"video", src?, poster?, alt}
  media       jsonb not null default '{"kind":"image","alt":""}'::jsonb,

  sort_order  integer not null default 0,

  -- Yayindan kaldirmak silmekten iyidir: kayit ve medya duruyor,
  -- sadece siteye cikmiyor.
  published   boolean not null default true,

  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists services_sort_idx on public.services (sort_order, created_at);

drop trigger if exists services_touch on public.services;
create trigger services_touch
  before update on public.services
  for each row execute function public.touch_updated_at();

alter table public.services enable row level security;

-- Site ziyaretcisi (anon anahtar) yalnizca yayindaki kayitlari gorur.
-- Taslak bir hizmet yanlislikla siteye dusemez - bu kural veritabaninda,
-- uygulama kodunda degil.
drop policy if exists "services: yayindakiler herkese acik" on public.services;
create policy "services: yayindakiler herkese acik"
  on public.services for select
  using (published = true);

drop policy if exists "services: yonetici hepsini gorur" on public.services;
create policy "services: yonetici hepsini gorur"
  on public.services for select
  to authenticated
  using (public.is_admin());

drop policy if exists "services: yonetici ekler" on public.services;
create policy "services: yonetici ekler"
  on public.services for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "services: yonetici gunceller" on public.services;
create policy "services: yonetici gunceller"
  on public.services for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "services: yonetici siler" on public.services;
create policy "services: yonetici siler"
  on public.services for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Medya deposu
--
-- Bucket herkese acik okunur: gorseller zaten sitede yayimlanacak, imzali
-- URL uretmek hem gereksiz is hem de CDN onbelleklemesini bozar. Yazma
-- yetkisi yalnizca yoneticide.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media: herkes okur" on storage.objects;
create policy "media: herkes okur"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "media: yonetici yukler" on storage.objects;
create policy "media: yonetici yukler"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media: yonetici gunceller" on storage.objects;
create policy "media: yonetici gunceller"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and public.is_admin());

drop policy if exists "media: yonetici siler" on storage.objects;
create policy "media: yonetici siler"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and public.is_admin());
