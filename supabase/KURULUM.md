# Supabase kurulumu

Site bu adımlar tamamlanmadan da çalışır — içeriği `src/data/services.ts`
dosyasından okur. Kurulum, içeriğin **panelden** yönetilebilmesi için.

## 1. Proje oluştur

[supabase.com](https://supabase.com) → yeni proje. Bölge olarak Frankfurt
(`eu-central-1`) Türkiye'ye en yakın olanı.

## 2. Şemayı kur

Supabase panelinde **SQL Editor → New query**, `migrations/0001_content.sql`
dosyasının tamamını yapıştır ve **Run**.

Bu adım şunları kuruyor:

- `services` tablosu ve sıralama indeksi
- `admins` tablosu — panele kimin girebileceği burada tutuluyor
- Satır bazlı güvenlik (RLS) kuralları: ziyaretçi yalnızca yayındaki
  kayıtları görür, yazma yetkisi yalnızca yöneticide
- `media` adında herkese açık okunur dosya deposu

Dosya tekrar çalıştırılabilir; ikinci kez çalıştırmak zarar vermez.

## 3. Yönetici hesabı aç

**Authentication → Users → Add user** ile e-posta ve parola belirle
("Auto Confirm User" işaretli olsun).

> Parolayı bu dosyaya veya başka bir proje dosyasına yazma — parola
> yöneticisinde dursun. Proje klasörü yedeklenir, zip'lenir, paylaşılır;
> içine yazılan parola artık gizli sayılmaz.

Sonra **SQL Editor**'de o hesabı yönetici listesine ekle — kendi
e-postanı yaz:

```sql
insert into public.admins (user_id, email)
select id, email from auth.users where email = 'buraya@eposta.com'
on conflict (user_id) do nothing;
```

> Bu adım bilinçli olarak ayrı. Auth'a kayıtlı olmak panele girmeye
> yetmiyor; kayıt bu tabloya elle eklenmeden yetki oluşmuyor. Panelin
> kendisi yönetici üretemiyor.

## 4. Anahtarları projeye ver

**Project Settings → API** altındaki iki değeri proje kökünde
`.env.local` dosyasına yaz (`.env.example` bunun kopyası):

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

Bu iki değer tarayıcıya çıkar, gizli değildir — veriyi anahtar değil RLS
kuralları koruyor. `.env.local` zaten `.gitignore` içinde.

Ardından geliştirme sunucusunu yeniden başlat (`.env` değişiklikleri
çalışırken okunmuyor).

## 5. İçeriği aktar

`/admin` → giriş yap → **Hizmetler** → **Mevcut içeriği aktar**.

Koddaki on hizmet veritabanına taşınır. Aynı adrese sahip kayıtlara
dokunmaz, yani ikinci kez basmak güvenli.

Bu andan sonra `src/data/services.ts` yalnızca yedek: Supabase erişilemez
olursa site o dosyaya düşer ve ayakta kalır.

---

## Yayına alırken

Ortam değişkenlerini hosting sağlayıcısına da girmeyi unutma. Supabase
tarafında ek bir ayar gerekmiyor; RLS kuralları hem geliştirme hem üretim
için aynı.

## Yeni yönetici eklemek

3. adımdaki iki işlemi tekrarla: önce Authentication'dan kullanıcı, sonra
`admins` tablosuna kayıt.

## Yönetici çıkarmak

```sql
delete from public.admins where email = 'cikarilacak@eposta.com';
```

Hesap Auth'ta durur ama panele giremez.
