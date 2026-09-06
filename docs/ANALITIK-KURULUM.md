# Analitik ve SEO — sana kalanlar

Kod tarafı bitti. Bu dosyadaki maddeler hesap açma, anahtar alma ve panel
ayarı gerektirdiği için sende.

Kanonik alan adı **`https://www.havadanharita.com`** (apex buraya 308 ile
yönleniyor). Aşağıda her yerde www'lu adresi kullan — Search Console mülkü,
GA4 veri akışı, hepsi.

---

## 1. GA4 — 15 dakika

- [ ] [analytics.google.com](https://analytics.google.com) → **Yönetici → Mülk oluştur**
- [ ] Veri akışı: **Web**, adres `https://www.havadanharita.com`
- [ ] Ölçüm kimliğini kopyala — `G-` ile başlayan on haneli kod
- [ ] Vercel → proje → **Settings → Environment Variables**:
      `NEXT_PUBLIC_GA_ID` = `G-XXXXXXXXXX`
      Production, Preview ve Development — **üçünü de işaretle**
- [ ] **Yeniden deploy et.** Vercel → Deployments → en üsttekinde ⋯ → Redeploy

> `NEXT_PUBLIC_` ile başlayan değişkenler derleme anında koda gömülüyor.
> Yeniden deploy etmezsen değişkeni eklemiş olman hiçbir şey değiştirmez.

**Doğrulama:** siteyi aç → çerez bandı çıkmalı → **Kabul et** → GA4'te
Raporlar → Gerçek Zamanlı'da kendini gör. Bandı görmüyorsan değişken
gitmemiştir ya da yeniden deploy edilmemiştir.

**Kontrol etmen gereken ikinci şey:** gizli sekmede aç, **Reddet**'e bas,
tarayıcı geliştirici araçlarında Network sekmesinde `googletagmanager`
araması yap — hiçbir istek çıkmamalı. Çıkıyorsa bana söyle.

---

## 2. Search Console — 10 dakika

- [ ] [search.google.com/search-console](https://search.google.com/search-console)
- [ ] Mülk türü: **Alan adı** (`havadanharita.com`) — bu hem apex hem www'yu
      kapsar, URL öneki mülkünden iyidir
- [ ] Doğrulama: DNS'e TXT kaydı ekle (alan adı hangi panelde duruyorsa orada)
- [ ] Doğrulandıktan sonra **Site Haritaları** → şunu gönder:
      `https://www.havadanharita.com/sitemap.xml`
- [ ] GA4 ile eşleştir: GA4 → Yönetici → **Search Console bağlantıları**

Sitemap'te şu an 5 sabit sayfa + 10 hizmet + 16 proje var; panelden içerik
eklendikçe kendiliğinden büyüyor, elle güncellemen gereken bir liste yok.

---

## 3. Vercel Web Analytics — 2 dakika

Paket ve kod kurulu; açman yeterli.

- [ ] Vercel → proje → **Analytics** sekmesi → **Enable**

Çerezsiz olduğu için onay bandına takılmıyor. GA4 rakamları onay reddi
yüzünden sistematik olarak eksik çıkar (tipik olarak %30-50); gerçek trafik
hacmini bu gösterir. İkisi arasındaki farkı görmek işine yarar.

Planında ücretli görünüyorsa şimdilik atla, kritik değil.

---

## 4. Çerez politikası metnini gözden geçir

`/cerez-politikasi` sayfası yazıldı ve sitede çalışıyor. İçindekiler
gerçek: hangi çerez, kim yazıyor, ne kadar duruyor.

- [ ] Metni okuyup onayla — özellikle "Zorunlu çerezler" bölümü
- [ ] Hukuki danışmanın varsa bir kez baktır

Aylık ziyaretçi sayısı büyürse KVKK aydınlatma metni de gerekebilir; şimdilik
çerez politikası yeterli.

---

## 5. İsteğe bağlı — sonradan

- [ ] **Bing Webmaster Tools** — Search Console'dan içe aktarma yapıyor,
      beş dakika. ChatGPT aramasının bir kısmı Bing dizinini kullanıyor.
- [ ] **Open Graph görseli** — şu an sayfa paylaşıldığında görsel çıkmıyor.
      1200×630 bir kapak görseli hazırlanıp `metadataBase` yanına eklenebilir.
- [ ] **GA4 dönüşüm olayı** — "Teklif alın" tıklamaları olay olarak
      işaretlenebilir. Trafik oluştuktan sonra anlamlı olur.

---

## Kodda ne var — bilmen gerekenler

**Onay verilmeden Google'a tek istek gitmiyor.** Google'ın Consent Mode'u
reddedilse bile gtag.js'i yükleyip çerezsiz sinyal göndermeye izin veriyor;
burada o yol tercih edilmedi. Karar verilmemişse veya reddedilmişse ölçüm
kodu sayfaya hiç yüklenmiyor. Savunması net.

**Ölçüm kimliği yoksa hiçbir şey render edilmiyor** — çerez bandı da
çıkmıyor. Yerelde ve preview ortamlarında site eskisi gibi davranıyor.

**`/llms.txt`** eklendi. Sitemap tarayıcıya "hangi URL'ler var" der; bu
dosya "hangi sayfa neyi cevaplıyor" der ve üretken arama motorlarının
alıntılarken bakacağı yer. İçeriği katalogdan üretiliyor, panelden hizmet
veya proje eklendiğinde kendiliğinden güncelleniyor.

**Alan adı tek yerden yönetiliyor:** `src/lib/site.ts`. Daha önce yirmi ayrı
dosyada sabit yazıyordu ve www kararından sonra hepsini tek tek bulmak
gerekti. Bir daha gerekmeyecek.

**Yönetim paneli ölçülmüyor.** `/admin` altında ne GA4 çalışıyor ne de
çerez bandı çıkıyor — orası bir çalışma aracı, ziyaretçi trafiği değil.
