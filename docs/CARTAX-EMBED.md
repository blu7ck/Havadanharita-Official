# CartaX gömülü görüntüleyici (projeler)

Site, CartaX'te açılmış **herkese açık ve süresiz** bir paylaşımı proje kartının altında
canlı görüntüleyici olarak gösterebilir (harita, ortofoto, nokta bulutu, 360°).

## Nasıl kullanılır (yönetici)

1. CartaX'te ilgili projeyi **Paylaş** → erişim "Herkese açık", süre **Süresiz**.
2. Paylaşımlar → ilgili link → **Göm** sekmesi. İsteğe bağlı alan adı beyaz listesine
   `https://havadanharita.com` yazılırsa görüntüleyici yalnız bu sitede çalışır.
3. Oradaki kodu (ya da yalnız paylaşım linkini) panelde projenin **CartaX gömme** alanına yapıştır.

Bileşen metnin içinden yalnız paylaşım kimliğini alır; adres her zaman CartaX kökünden üretilir.

## Nasıl bağlanır (geliştirici)

```tsx
import { CartaXEmbed } from "@/components/cartax/CartaXEmbed";

// proje verisinde (panel alanı ya da statik veri): cartaxEmbed?: string
<CartaXEmbed share={project.cartaxEmbed} title={project.title} height={560} />
```

- `share` boş/geçersizse bileşen hiçbir şey çizmez; kart düzeni bozulmaz.
- Ortam değişkeni `NEXT_PUBLIC_CARTAX_ORIGIN` yalnız test ortamı için (varsayılan `https://cartax.fixurelabs.dev`).
- Görüntüleyici tam ekran ve konum izni ister (`allow="fullscreen; geolocation"`); iframe içinde çerez/oturum yoktur.
- Alt satırdaki "CartaX ile görüntüleyin" bağlantısı hizmet şartının parçasıdır; kaldırılmamalı.
