import Image from "next/image";

/**
 * Marka isareti.
 *
 * Kaynak: public/logo/havadanharita-lockup.png — musterinin verdigi
 * havadanharita-2.PNG dosyasindan uretildi. Iki islem yapildi:
 *
 *  1) Siyah zemin ALFAYA cevrildi. Orijinal dosya opak; oldugu gibi
 *     kullanilsa navbar hapinin ve kart yuzeylerinin uzerinde siyah bir
 *     dikdortgen olarak gorunurdu.
 *  2) Bos kenarlar kirpildi ve 1400px genislige olceklendi (retina icin
 *     yeterli, dosya 116 KB).
 *
 * Logo YAZIYI ICERIYOR; bu yuzden yaninda ayrica metin yazilmiyor.
 */
const LOGO_SRC = "/logo/havadanharita-lockup.png";
const LOGO_W = 1400;
const LOGO_H = 722;

export function LogoMark({
  className = "",
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={LOGO_SRC}
      alt="Havadan Harita"
      width={LOGO_W}
      height={LOGO_H}
      priority={priority}
      className={className}
    />
  );
}

/**
 * Yatay kilit - navbar ve altbilgi.
 *
 * `markClass` yuksekligi belirliyor. Logonun icindeki yazi toplam
 * yuksekligin ~%15'i; bu yuzden navbar'da h-7 gibi kucuk bir deger
 * verildiginde marka adi okunmaz hale geliyor. Cagiran taraflar bunu
 * gozetiyor.
 */
export function LogoLockup({
  className = "",
  markClass = "h-10 w-auto",
  priority = false,
}: {
  className?: string;
  markClass?: string;
  priority?: boolean;
}) {
  return (
    <span className={`inline-flex items-center ${className}`}>
      <LogoMark className={markClass} priority={priority} />
    </span>
  );
}

/** Dikey kilit - acilis sahnesindeki buyuk kullanim. */
export function LogoStacked({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex ${className}`}>
      <LogoMark className="h-auto w-full" priority />
    </span>
  );
}
