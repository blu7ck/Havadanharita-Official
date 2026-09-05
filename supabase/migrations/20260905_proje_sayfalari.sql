-- ============================================================================
-- Havadan Harita — proje detay sayfalari
--
-- Supabase panelinde: SQL Editor > New query > yapistir > Run.
-- Tekrar calistirilabilir.
--
-- Her proje kendi URL'sini aliyor (/projeler/<slug>). Sebep goruntuleyici:
-- CartaX gomme penceresi 560px ve WebGL calistiriyor; on tanesini ayni
-- sayfaya koymak hem agir hem de tarayicilarin es zamanli WebGL baglam
-- sinirina takiliyor. Ayri sayfa ayni zamanda arama tarafinda kazanc -
-- her is kendi sorgusunu hedefleyen bir sayfa oluyor.
-- ============================================================================

alter table public.projects
  add column if not exists slug        text,
  add column if not exists summary     text not null default '',
  add column if not exists description text not null default '';

comment on column public.projects.slug is
  'URL parcasi: /projeler/<slug>. Bos olan kayit detay sayfasi almaz.';
comment on column public.projects.summary is
  'Tek cumlelik ozet: kartta ve arama sonucu aciklamasinda gorunur.';
comment on column public.projects.description is
  'Detay sayfasinin govdesi. Bos satirla ayrilmis paragraflar.';

-- ---------------------------------------------------------------------------
-- Mevcut kayitlar icin adres uretimi
--
-- Aktarim sirasinda olusan kayitlarda slug yok. Elle girilmesini beklemek
-- yerine sehir adi + is basligindan uretiliyor.
--
-- translate() lower()'DAN ONCE calisiyor: Postgres'in varsayilan
-- collation'inda 'İ' kucultuldugunde birlesik noktali bir harf uretiliyor
-- ve adres bozuluyor. Buyuk Turkce harfler dogrudan ASCII karsiligina
-- cevriliyor.
--
-- Ayni adrese dusen kayitlar icin sona sira numarasi ekleniyor.
-- ---------------------------------------------------------------------------
with base as (
  select
    p.id,
    left(
      trim(both '-' from regexp_replace(
        lower(translate(c.name || '-' || p.title,
                        'ÇĞİIÖŞÜçğıiöşü',
                        'cgiiosucgiiosu')),
        '[^a-z0-9]+', '-', 'g'
      )),
      80
    ) as candidate
  from public.projects p
  join public.cities c on c.id = p.city_id
  where p.slug is null or p.slug = ''
),
numbered as (
  select id, candidate, row_number() over (partition by candidate order by id) as rn
  from base
  where candidate <> ''
)
update public.projects p
set slug = case when n.rn = 1 then n.candidate else n.candidate || '-' || n.rn end
from numbered n
where n.id = p.id;

-- Adres benzersiz olmali; bos birakilanlar (henuz uretilmemis) serbest.
create unique index if not exists projects_slug_uidx on public.projects (slug);
