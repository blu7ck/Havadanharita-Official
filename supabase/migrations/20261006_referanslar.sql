-- ============================================================================
-- Havadan Harita — yonetilebilir referanslar
--
-- Supabase SQL Editor'da dosyanin tamamini calistirin. Tekrar calistirilabilir.
-- Mevcut Fixurelabs kaydi ilk kurulumda tasinir; sonraki calistirmalar panel
-- uzerinden yapilan duzenlemelerin ustune yazmaz.
-- ============================================================================

create table if not exists public.partners (
  id                  text primary key,
  name                text not null,
  logo_src            text not null,
  logo_width          integer not null default 1000 check (logo_width > 0),
  logo_height         integer not null default 300 check (logo_height > 0),
  website             text,
  role                text not null,
  service_slug        text,
  product_name        text,
  product_url         text,
  product_description text,
  featured            boolean not null default false,
  sort_order          integer not null default 0,
  published           boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint partners_product_complete check (
    (product_name is null and product_url is null and product_description is null)
    or
    (product_name is not null and product_url is not null and product_description is not null)
  )
);

create index if not exists partners_sort_idx
  on public.partners (sort_order, created_at);

drop trigger if exists partners_touch on public.partners;
create trigger partners_touch
  before update on public.partners
  for each row execute function public.touch_updated_at();

alter table public.partners enable row level security;

drop policy if exists "partners: yayindakiler herkese acik" on public.partners;
create policy "partners: yayindakiler herkese acik"
  on public.partners for select
  using (published = true);

drop policy if exists "partners: yonetici hepsini gorur" on public.partners;
create policy "partners: yonetici hepsini gorur"
  on public.partners for select to authenticated
  using (public.is_admin());

drop policy if exists "partners: yonetici yazar" on public.partners;
create policy "partners: yonetici yazar"
  on public.partners for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

insert into public.partners (
  id, name, logo_src, logo_width, logo_height, website, role, service_slug,
  product_name, product_url, product_description, featured, sort_order, published
)
values (
  'fixurelabs',
  'Fixurelabs',
  '/brand/fixurelabs-logo-signature.png',
  2544,
  658,
  'https://fixurelabs.dev',
  'Yazılım iş ortağı — coğrafi veri görüntüleme platformu CartaX''in geliştiricisi',
  'yazilim',
  'CartaX',
  'https://cartax.world',
  'Coğrafi veri görüntüleme platformu: ortofoto, nokta bulutu ve üç boyutlu modeller tarayıcıdan açılıyor; kurulum, lisans ve indirme gerekmiyor.',
  true,
  1,
  true
)
on conflict (id) do nothing;
