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
| 5 | `supabase/migrations/20260906_acilis_icerigi.sql` | `landing_content` tablosu (açılış sayfası metinleri) + `services.show_in_legend` kolonu |
| 6 | `supabase/migrations/20260906_talepler.sql` | `talepler` tablosu (iletişim formu) |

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

### Panel sekmeleri

| Sekme | Yönettiği şey |
|-------|---------------|
| **Hizmetler** | Hizmet metinleri, medya, sıra, yayın durumu |
| **Sahalar** | Haritadaki şehirler ve altındaki iş kayıtları |
| **Düzenle** | Açılış sayfasının metinleri: karşılama, süreç adımları, CartaX cümlesi, harita başlıkları, lejant ve hakkımızda — ayrıca lejantta hangi yöntemin görüneceği ve sırası |
| **Talepler** | İletişim formundan gelen teklif talepleri; okundu işaretleme ve silme |

### Panelde ne varsa sitede o var

Bu kural bilerek katı: **boş liste geçerli bir cevaptır.** Tüm sahaları
silersen harita boşalır, tüm hizmetleri yayından kaldırırsan hizmetler sayfası
boşalır, Düzenle'de bir metni silersen o metin sitede de yok olur.

`src/data/` altındaki dosyalar bunun *yedeği değil*, yalnızca iki dar durumda
devreye giriyor:

| Durum | Ne olur |
|-------|---------|
| Supabase ortam değişkenleri hiç tanımlı değil | Site `src/data/` ile çalışır (env'siz geliştirme kurulumu) |
| `services` sorgusu hata verir | Hizmetler `src/data/services.ts`'ten okunur — orası gerçek katalog, sitenin ayakta kalması doğru |
| `cities` sorgusu hata verir | **Boş liste** döner. `src/data/cities.ts` yer tutucu; kesintide uydurma referans yayınlamaktansa proje bölümü boş kalır |
| `landing_content` satırı hiç yok | `src/data/landing.ts` metinleri kullanılır (ilk kayda kadar) |

> Bir zamanlar boş tablo da yedeğe düşüyordu. Sonucu şuydu: panelden her şeyi
> siliyorsun, sitede hiçbir şey değişmiyor — çünkü kodda duran yer tutucular
> geri geliyordu. Kaldırıldı.

### İçeriği aktar

Veritabanı boşken panelde birer düğme çıkıyor:

- `/admin/hizmetler` → **Mevcut içeriği aktar** (10 hizmet — gerçek katalog)
- `/admin/sahalar` → **Örnek kayıtları aktar** (14 şehir, 16 iş — **yer tutucu**,
  gerçek iş geçmişi değil)

Aynı adrese sahip kayda dokunmaz, yani ikinci kez basmak güvenlidir.

### Teklif formu

`/iletisim` formundan gelen talep ÖNCE Supabase’e (`talepler`) yazılıyor,
sonra bildirim maili gidiyor. Sıra bilinçli: mail sağlayıcısı cevap vermezse ya da
anahtar süresi dolarsa talep yine de kayıtlı ve panelde görünüyor.

Bildirim için üç değişken gerekiyor — üçü birden tanımlı değilse adım atlanıyor,
kayıt yine de yapılıyor:

```
RESEND_API_KEY=
TALEP_GONDEREN=   # Resend’de DOĞRULANMIŞ alan adında olmak zorunda
TALEP_ALICI=
```

> Resend’de alan adı eklerken **alt alan adı** kullanıldı (`send.havadanharita.com`).
> Sebebi: bir alan adında tek bir SPF kaydı olabilir ve kökte İHS’in kaydı
> duruyor; köke ikinci bir SPF eklemek mevcut maili bozardı.

Forma **bal küpü** alanı kondu (ekranda ve sekme sırasında yok). Dolu gelen
gönderim sessizce yutuluyor.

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

**Kurulu ve çalışıyor:**

- **Vercel Speed Insights** — gerçek ziyaretçilerden Core Web Vitals. Açılış
  sayfası WebGL sahnesi çalıştırdığı için burada özellikle anlamlı. Çerezsiz.
- **Vercel Web Analytics** — çerezsiz sayfa/ziyaretçi sayımı. Vercel panelinden
  etkinleştirilmesi gerekiyor.
- **GA4 + KVKK çerez onay bandı** (`src/components/analytics/Analytics.tsx`) —
  `NEXT_PUBLIC_GA_ID` tanımlıysa devreye giriyor.

**GA4 nasıl çalışıyor:** onay verilmeden `gtag` **hiç yüklenmiyor**. Google'ın
Consent Mode'u reddedilse bile çerezsiz sinyal göndermeye izin veriyor; burada
o yol tercih edilmedi, savunması zayıf. Karar verilmemişse veya reddedilmişse
Google'a tek bir istek bile çıkmıyor.

`NEXT_PUBLIC_GA_ID` boşsa bileşen hiçbir şey render etmiyor — çerez bandı da
çıkmıyor. Yerel geliştirme ve preview ortamları etkilenmiyor.

`/admin` altında ne ölçüm var ne de band.

**Yapılacaklar sende:** GA4 mülkü açma, Search Console doğrulaması ve Vercel
Web Analytics'i etkinleştirme adım adım [`docs/ANALITIK-KURULUM.md`](docs/ANALITIK-KURULUM.md)
dosyasında.

---

## SEO / GEO

**Kanonik alan adı `https://www.havadanharita.com`** — apex buraya 308 ile
yönleniyor. Adres **`src/lib/site.ts`** içinde tek yerde tanımlı; kanonik
etiketler, site haritası, robots ve tüm yapılandırılmış veri oradan besleniyor.
Alan adı değişirse tek satır yeterli.

- **`/sitemap.xml`** — sabit sayfalar + hizmet + proje sayfaları, katalogdan üretiliyor
- **`/robots.txt`** — üretken arama tarayıcıları bilinçli olarak engellenmiyor;
  kapalı tek yer `/admin`
- **`/llms.txt`** — üretken arama motorları için: hangi sayfa neyi cevaplıyor.
  İçeriği katalogdan üretiliyor, panelden içerik eklendikçe kendiliğinden
  güncelleniyor.
- **Yapılandırılmış veri** — hizmet sayfalarında `Service` + `FAQPage`,
  proje sayfalarında `CreativeWork` (+ `spatialCoverage` ile sahanın koordinatı),
  hepsinde `BreadcrumbList`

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

**Önbellek anahtarlarında sürüm var** (`cities:list:v2`, `services:list:v2`). Dönen nesnenin şekli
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
