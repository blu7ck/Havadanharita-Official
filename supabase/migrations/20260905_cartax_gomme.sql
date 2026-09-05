-- ============================================================================
-- Havadan Harita — CartaX gomme alani
--
-- Supabase panelinde: SQL Editor > New query > yapistir > Run.
-- Tekrar calistirilabilir.
--
-- Neden `media` icine kind:"embed" olarak DEGIL de ayri sutun:
-- gomme bir gorsel degil, proje basina TEK bir goruntuleyici. `media`
-- alani gorsel/video icin ve ileride cogullanabilir; ikisini ayni yerde
-- tutmak "bir projede hem gorsel hem gomme olsun" durumunu imkansiz
-- kilardi. Fixurelabs tarafiyla da bu sekilde kararlastirildi.
--
-- Alan SERBEST METIN. Yonetici paylasim linkini, CartaX'in urettigi tam
-- gomme kodunu ya da yalnizca kimligi yapistirabiliyor; UUID'yi
-- CartaXEmbed bileseni kendisi cikariyor. Dogrulamayi veritabanina
-- tasimiyoruz - kabul edilen bicimler bilesenin sorumlulugunda ve orada
-- degisebilir.
-- ============================================================================

alter table public.projects
  add column if not exists cartax_share text;

comment on column public.projects.cartax_share is
  'CartaX paylasim linki, gomme kodu veya kimligi. Bos = goruntuleyici cizilmez.';
