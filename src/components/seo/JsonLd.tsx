/**
 * Yapilandirilmis veri.
 *
 * Arama motorlari icerigi zaten okuyor; schema.org isaretlemesi ise onu
 * makine tarafinda tartismasiz hale getiriyor - bu sayfa bir HIZMET,
 * su firmaya ait, sunlar sorulup sunlar cevaplaniyor. Uretken arama
 * motorlarinin alinti yaparken en cok guvendigi bicim bu.
 *
 * Sunucu bileseni: JSON build sirasinda gomuluyor, istemciye ek is
 * dusmuyor. `<` kacisi XSS icin degil, script etiketinin erken
 * kapanmamasi icin.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
