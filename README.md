# Havadan Harita

İnsansız hava araçlarıyla fotogrametri, LiDAR ve 3B modelleme yapan firmanın
kurumsal sitesi. Açılış sayfası WebGL ile kurulmuş sinematik bir iniş
(uzaydan Türkiye haritasına), iç sayfalar içerik ağırlıklı ve statik üretiliyor.
İçerik yönetimi `/admin` altındaki panelden yapılıyor.

**Yığın:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript ·
Tailwind CSS 4 · React Three Fiber · Supabase (Postgres + Auth + Storage)

---

## Hızlı başlangıç

```bash
npm install
cp .env.example .env.local     # değerleri doldur, aşağıya bak
npm run dev
```

Site `http://localhost:3000` adresinde açılır.

> **Supabase olmadan da çalışır.** Ortam değişkenleri tanımlı değilse içerik
> `src/data/` altındaki dosyalardan okunur ve site ayakta kalır; yalnızca
> `/admin` paneli "Kurulum tamamlanmamış" der. Bu davranış bilinçli — kurulum
> yarım kalsa bile hiçbir sayfa çökmez.

### Ortam değişkenleri

`.env.local` içine iki değer gerekiyor (Supabase → Project Settings → API):

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

İkisi de tarayıcıya çıkar, gizli değildir — veriyi anahtar değil, veritabanındaki
RLS kuralları korur. **`SUPABASE_SERVICE_ROLE_KEY` bu projede kullanılmıyor ve
tanımlanmamalı**; RLS'i tamamen atladığı için kullanılmayan bir yetki anahtarını
ortamda tutmak gereksiz risk.

Opsiyonel: `NEXT_PUBLIC_CARTAX_ORIGIN` (varsayılan `https://cartax.fixurelabs.dev`).

---

## Supabase kurulumu

Supabase panelinde **SQL Editor → New query** açıp dosyaların tamamını sırayla
yapıştır ve çalıştır. Hepsi tekrar çalıştırılabilir; ikinci kez çalıştırmak
zarar vermez.

> ⚠️ **Sıra önemli ve alfabetik sıra yanlış.** Dosya adları aynı güne damgalı
> olduğu için alfabetik dizilim bağımlılık sırasını vermiyor. Aşağıdaki sırayı
> izle.

| # | Dosya | Ne yapar |
|---|-------|----------|
| 1 | `supabase/migrations/0001_content.sql` | `services`, `admins`, RLS kuralları, `media` dosya deposu |
| 2 | `supabase/migrations/20260905_saha_projeleri.sql` | `cities` + `projects` tabloları |
| 3 | `supabase/migrations/20260905_cartax_gomme.sql` | `projects.cartax_share` kolonu |
| 4 | `supabase/migrations/20260905_proje_sayfalari.sql` | `projects.slug/summary/description` + mevcut kayıtlara adres üretimi |

### Yönetici hesabı

Auth'a kayıtlı olmak panele girmeye **yetmez**; yetki ayrı bir tabloda tutulur
ve panelin kendisi yönetici üretemez.

1. **Authentication → Users → Add user** (Auto Confirm işaretli)
2. SQL Editor'de o hesabı yönetici listesine ekle:

```sql
insert into public.admins (user_id, email)
select id, email from auth.users where email = 'ornek@eposta.com'
on conflict (user_id) do nothing;
```

Yetki almak için: `delete from public.admins where email = '...';`
Hesap Auth'ta kalır ama panele giremez.

> Parolayı proje dosyalarına yazma — parola yöneticisinde dursun.

### İçeriği aktar

Panele girdikten sonra iki yerde birer düğme var:

- `/admin/hizmetler` → **Mevcut içeriği aktar** (10 hizmet)
- `/admin/sahalar` → **Mevcut içeriği aktar** (14 şehir, 16 iş)

Bunlar `src/data/` altındaki kayıtları veritabanına taşır. Aynı adrese sahip
kayda dokunmaz, yani ikinci kez basmak güvenlidir. Ondan sonra `src/data/`
yalnızca yedek: Supabase erişilemez olursa site o dosyalara düşer.

---

## Yayına alma (Vercel)

Proje paylaşımlı hostinge (cPanel vb.) kurulamaz ve statiğe indirgenemez:
`src/proxy.ts` her `/admin` isteğinde oturum tazeliyor, panelin kaydetme
işlemleri Server Action, içerik `revalidateTag` ile talep üzerine yeniden
üretiliyor. Node ≥ 20.9 çalıştıran bir ortam gerekiyor.

1. [vercel.com/new](https://vercel.com/new) → bu depoyu import et (Framework
   otomatik "Next.js" gelir, ayar değiştirme)
2. **Deploy'a basmadan önce** Environment Variables'a iki Supabase değişkenini
   gir — Production/Preview/Development hepsi işaretli
3. Region: **Frankfurt (fra1)** — Supabase de orada, veritabanı gidiş-dönüşü kısalır
4. Deploy

> ⚠️ `NEXT_PUBLIC_` ile başlayan değişkenler **derleme anında** koda gömülür.
> Deploy'dan sonra eklersen etkisi olmaz; yeniden deploy gerekir.

**Alan adı `havadanharita.com` olmalı.** `metadataBase` kodda sabit; sitemap,
robots ve tüm JSON-LD adresleri bundan üretiliyor. Başka bir alan adında
yayınlanırsa yapılandırılmış veri yanlış siteyi işaret eder.

DNS'i Cloudflare'a taşımak zorunlu değil. Taşınırsa Vercel'e işaret eden
kayıtlar **gri bulut (DNS only)** kalmalı — turuncu bırakılırsa iki CDN üst üste
biner. Nameserver değiştirilecekse önce MX/SPF/DKIM kayıtları taşınmalı, yoksa
`info@havadanharita.com` postası kesilir.

---

## Analitik

**Kurulu:** Vercel Speed Insights (`src/app/layout.tsx`). Gerçek ziyaretçilerden
Core Web Vitals ölçüyor. Açılış sayfası WebGL sahnesi çalıştırdığı için bu
ölçüm burada özellikle anlamlı — laboratuvar testleri o yükün gerçek
cihazlardaki karşılığını göstermiyor. Çerezsiz, onay bandı gerektirmiyor.

**Yayına alırken yapılacaklar** (gerçek alan adı bağlandıktan sonra, önce değil):

- **Google Search Console** — SEO işinin karşılığı orada görünür: hangi sorgu
  hangi hizmet/proje sayfasına iniyor. Doğrulama gerçek alan adında yapılmalı.
- **GA4** — Search Console ile eşleştir. **Çerez kullandığı için KVKK onay bandı
  şart** ve bant "kabul et" denmeden `gtag` yüklememeli. Sitede şu an onay bandı
  yok; GA4 ile birlikte kurulması gereken bir iş.
- **Vercel Web Analytics** (isteğe bağlı, tek satır) — çerezsiz olduğu için
  onay vermeyen ziyaretçileri de sayar. GA4 rakamları onay reddi yüzünden
  sistematik olarak eksik çıkar; gerçek trafik hacmini bu gösterir.

GA4 mülkünü geçici `*.vercel.app` adresinde açma — sonra gerçek alan adına
taşımak veriyi kirletir.

---

## Mimari — bilinmesi gerekenler

**Sayfalar statik kalır.** İçerik veritabanında ama sayfalar build/önbellekte
üretiliyor. Panelden kaydedildiği anda ilgili etiket ve yollar tazeleniyor
(`revalidateTag` + `revalidatePath`). Veriyi her istekte sorgulayan bir yapıya
dönüştürmek SEO ve hız açısından geriye gidiş olur.

**Yayın filtresi veritabanında, uygulama kodunda değil.** Anon anahtarla yapılan
her okuma yalnızca `published = true` satırları görür. Taslak bir hizmetin veya
sahanın kazara siteye düşmesi mümkün değil.

**Yetki iki katmanlı.** `src/proxy.ts` yalnızca optimistik kontrol yapar
(oturum çerezi var mı). Gerçek karar veriye en yakın yerde:
`src/lib/auth/session.ts` içindeki `requireAdmin()`. Her sunucu eylemi bunu
ayrıca çağırır — sunucu eylemleri dışarıdan çağrılabilir uç noktalardır,
arayüzde düğmeyi gizlemek yetki kontrolü yerine geçmez.

**Next 16 farkları:** `middleware.ts` artık `proxy.ts`; `revalidateTag` iki
argüman alıyor. `use cache` direktifi kullanılmadı çünkü `cacheComponents: true`
gerektiriyor ve o bayrak PPR + `<Activity>` ile gezinme durumu koruma getiriyor
— açılış sayfasındaki WebGL sahnesi için risk.

**Önbellek anahtarlarında sürüm var** (`cities:list:v2`). Dönen nesnenin şekli
değiştiğinde numarayı artır, yoksa eski önbellek girişleri olmayan alanları
okumaya çalışır.

---

## Dizin haritası

```
src/
  app/
    admin/            yönetim paneli (giriş + (panel) grubu)
    hizmetler/        hizmet sunumu + /hizmetler/<slug> detay
    projeler/         proje listesi + /projeler/<slug> detay
    proxy yok — kök: src/proxy.ts
  components/
    scene/            WebGL sahnesi (globe, harita, pinler)
    landing/          açılış anlatı katmanları
    admin/            panel ortak bileşenleri
    cartax/           CartaX gömülü görüntüleyici
  data/               tip tanımları + YEDEK içerik
  lib/
    content/          okuma katmanı (site + panel)
    supabase/         istemciler (public / server / browser)
    auth/             oturum ve yetki (DAL)
supabase/migrations/  SQL şema dosyaları
docs/                 konu bazlı notlar (CartaX gömme vb.)
```

## Komutlar

```bash
npm run dev        # geliştirme
npm run build      # üretim derlemesi
npm run typecheck  # tsc --noEmit
npm run lint
```
