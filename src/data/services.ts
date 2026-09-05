import type { Service } from "./service-types";

export type { Service, ServiceMedia } from "./service-types";

/**
 * Hizmet katalogu.
 *
 * Metinler yontemi anlatiyor, firma iddiasi tasimiyor: "bu yontem sunu
 * uretir, su hassasiyette calisir" seklinde. Sayisal degerler sektorde
 * kabul gormus tipik araliklar; bir isin teklifinde saha kosullarina gore
 * netlesiyor. Musteriden gelen gercek proje degerleri geldiginde
 * guncellenecek.
 *
 * `media.src` bos: gorsel/video dosyalari geldiginde doldurulacak, o ana
 * kadar sayfada olculeri belli bir yer tutucu cerceve duruyor.
 */
export const services: Service[] = [
  {
    slug: "hava-lidar",
    code: "LDR",
    title: "Hava LiDAR",
    summary:
      "Bitki örtüsünün altındaki zemini de gören aktif lazer tarama; fotogrametrinin yetersiz kaldığı arazide.",
    lead: "Ağaç örtüsü altındaki gerçek zemini görmek gerektiğinde başvurulan yöntem.",
    intro: [
      "LiDAR, hava aracına takılı bir tarayıcının saniyede yüz binlerce lazer darbesi göndererek yeryüzünden dönen sinyalin süresini ölçmesi esasına dayanır. Her darbe bir mesafe, her mesafe bir nokta üretir; sonuçta arazinin milyonlarca noktadan oluşan üç boyutlu bir kopyası çıkar.",
      "Yöntemi fotogrametriden ayıran şey, lazerin bitki örtüsü arasındaki boşluklardan geçebilmesidir. Aynı darbeden birden fazla dönüş alınır: ilki yaprak ve dallardan, sonuncusu genellikle zeminden. Bu sayede ormanlık alanda, makilikte veya yoğun tarım örtüsü altında gerçek arazi yüzeyi çıkarılabilir — kameranın göremediği yer.",
      "Toplanan ham nokta bulutu sınıflandırılır: zemin, bitki örtüsü, yapı, enerji hattı ve gürültü ayrı katmanlara ayrılır. Teslim edilen veri bu sınıflandırmayla birlikte gelir; müşteri yalnızca zemini alıp hidrolik model kurabilir ya da bitki katmanıyla ağaç yüksekliği analizi yapabilir.",
    ],
    steps: [
      {
        title: "Uçuş planı ve kalibrasyon",
        body: "Saha sınırı, istenen nokta yoğunluğu ve arazi eğimine göre şerit planı çıkarılır. Uçuş öncesi tarayıcı ve konumlandırma sistemi kalibre edilir.",
      },
      {
        title: "Veri toplama",
        body: "Planlanan şeritler binişimli uçulur. Aynı anda GNSS ve ataletsel ölçüm birimi kaydedilir; bu kayıt sonradan noktaların konumunu çözmek için kullanılır.",
      },
      {
        title: "Dengeleme ve sınıflandırma",
        body: "Şeritler birbirine dengelenir, yer kontrol noktalarıyla doğrulanır. Ardından nokta bulutu zemin, bitki, yapı ve hat olarak sınıflandırılır.",
      },
      {
        title: "Teslim ve doğruluk raporu",
        body: "Sınıflandırılmış nokta bulutu, sayısal arazi modeli ve kesitler teslim edilir. Yanında ölçülen hata değerlerini gösteren doğruluk raporu bulunur.",
      },
    ],
    useCases: [
      "Ormanlık ve makilik arazide zemin modeli çıkarma",
      "Taşkın ve hidrolik modelleme için arazi yüzeyi",
      "Heyelan riski taşıyan yamaçların dönemsel izlenmesi",
      "Enerji iletim hattı koridorlarında ağaç yaklaşma analizi",
      "Arkeolojik alanlarda bitki örtüsü altı yüzey tespiti",
    ],
    outputs: ["Sınıflandırılmış nokta bulutu (LAS/LAZ)", "Sayısal arazi modeli (DTM)", "Kesit ve profil çizimleri"],
    spec: { label: "Nokta yoğunluğu", value: "100–300 nokta/m²" },
    details: [
      { label: "Nokta yoğunluğu", value: "100–300 nokta/m²" },
      { label: "Düşey doğruluk", value: "± 5–10 cm" },
      { label: "Yatay doğruluk", value: "± 10–15 cm" },
      { label: "Bitki geçirgenliği", value: "Çoklu dönüş, zemin ayrımı" },
      { label: "Teslim formatları", value: "LAS, LAZ, DWG, GeoTIFF" },
    ],
    faq: [
      {
        q: "LiDAR ile fotogrametri arasındaki fark nedir?",
        a: "Fotogrametri görüntüden üç boyut üretir, dolayısıyla yalnızca kameranın gördüğü yüzeyi ölçer; ağaç örtüsü altını göremez. LiDAR aktif bir lazer sistemidir, örtü arasındaki boşluklardan geçip zeminden dönüş alabilir. Açık arazide fotogrametri genellikle yeterli ve daha ekonomiktir; bitki örtüsü varsa LiDAR gerekir.",
      },
      {
        q: "Bulutlu veya kapalı havada LiDAR uçuşu yapılabilir mi?",
        a: "LiDAR kendi ışık kaynağını kullandığı için güneş açısına bağlı değildir ve fotogrametriye göre daha geniş bir hava penceresinde çalışabilir. Ancak yağış ve alçak bulut lazer dönüşünü bozar; bu koşullarda uçuş ertelenir.",
      },
      {
        q: "Teslim edilen nokta bulutu hangi yazılımlarda açılır?",
        a: "LAS ve LAZ endüstri standardı formatlardır; CloudCompare, Global Mapper, ArcGIS, QGIS, Civil 3D ve benzeri ortamlarda doğrudan açılır. Talep edilirse türetilmiş ürünler DWG veya GeoTIFF olarak da teslim edilir.",
      },
    ],
    icon: "M12 2v5 M12 7 4 20 M12 7l8 13 M12 7v13 M3 21h18",
    media: { kind: "video", alt: "Hava LiDAR taramasından elde edilen sınıflandırılmış nokta bulutu" },
  },
  {
    slug: "yersel-lazer-tarama",
    code: "TLS",
    title: "Yersel Lazer Tarama",
    summary:
      "Sabit istasyondan yüksek çözünürlüklü tarama; cephe, tünel ve tesis içinde milimetre ölçeğinde belgeleme.",
    lead: "Havadan görünmeyen yüzeyler ve milimetre hassasiyeti gerektiren işler için.",
    intro: [
      "Yersel lazer tarama, tripoda kurulan bir tarayıcının bulunduğu noktadan çevresini küresel olarak taramasıdır. Tek bir istasyon milyonlarca nokta üretir; birden fazla istasyon ortak hedefler üzerinden birleştirilerek yapının bütünü elde edilir.",
      "Havadan yöntemlerin göremediği yüzeyler burada devreye girer: bir binanın cephesi, bir tünelin iç kesiti, bir fabrikanın boru ve ekipman düzeni, bir köprünün alt yapısı. Bu yüzeyler yalnızca yerden ve yatay bakışla ölçülebilir.",
      "Hassasiyet milimetre mertebesindedir. Bu da yöntemi deformasyon takibi için uygun kılar: aynı yapı belirli aralıklarla taranıp taramalar karşılaştırıldığında, yapıdaki oturma veya şekil değişimi sayısal olarak belgelenebilir.",
    ],
    steps: [
      {
        title: "İstasyon planı",
        body: "Yapının geometrisine göre tarayıcının duracağı noktalar ve ortak hedeflerin yerleri belirlenir; gölgede kalacak yüzey bırakılmaz.",
      },
      {
        title: "Tarama",
        body: "Her istasyonda küresel tarama yapılır. Gerekirse aynı konumdan renkli görüntü de alınarak nokta bulutu renklendirilir.",
      },
      {
        title: "Kayıt ve birleştirme",
        body: "İstasyonlar ortak hedefler üzerinden birbirine kaydedilir, kayıt hatası raporlanır ve gerekirse ülke koordinat sistemine bağlanır.",
      },
      {
        title: "Çizim ve model üretimi",
        body: "Birleşik buluttan cephe çizimleri, kesitler veya üç boyutlu model üretilir; talep varsa BIM ortamına aktarılır.",
      },
    ],
    useCases: [
      "Tarihi yapı ve cephe belgelemesi",
      "Tünel ve galeri kesit ölçümü",
      "Endüstriyel tesis ve boru hattı envanteri",
      "Köprü, viyadük ve sanat yapısı incelemesi",
      "Dönemsel deformasyon ve oturma takibi",
    ],
    outputs: ["Yüksek yoğunluklu nokta bulutu", "Cephe ve kesit çizimi (DWG)", "Deformasyon karşılaştırma raporu"],
    spec: { label: "Nokta hassasiyeti", value: "± 2 mm" },
    details: [
      { label: "Nokta hassasiyeti", value: "± 2 mm" },
      { label: "Kayıt hatası", value: "< 3 mm (tipik)" },
      { label: "Tarama menzili", value: "İstasyon başına 100–300 m" },
      { label: "Renklendirme", value: "Opsiyonel, entegre görüntü ile" },
      { label: "Teslim formatları", value: "E57, LAS, RCP, DWG, IFC" },
    ],
    faq: [
      {
        q: "Yersel tarama ile drone taraması birlikte kullanılabilir mi?",
        a: "Evet, çoğu işte birlikte kullanılır. Drone çatıyı ve üstten görünen yüzeyleri, yersel tarayıcı cepheleri ve iç mekânı ölçer. İki veri ortak kontrol noktalarıyla birleştirilerek yapının bütünü elde edilir.",
      },
      {
        q: "Tarama sırasında tesisin çalışması durdurulmalı mı?",
        a: "Genellikle hayır. Tarama sırasında hareket eden nesneler gürültü olarak kaydedilir ama işleme aşamasında temizlenir. Yalnızca çok yoğun hareketin olduğu bölümlerde kısa duraklamalar planlanabilir.",
      },
      {
        q: "Deformasyon takibi için hangi aralıkla tarama gerekir?",
        a: "Aralık yapının durumuna ve beklenen hareket hızına bağlıdır; inşaat sürecinde aylık, oturma izlemede üç veya altı aylık dönemler yaygındır. Önemli olan her taramanın aynı kontrol ağına bağlanmasıdır.",
      },
    ],
    icon: "M12 4a2 2 0 100 4 2 2 0 000-4 M12 8v4 M12 12l-4 8 M12 12l4 8 M5 9a9 9 0 0114 0",
    media: { kind: "image", alt: "Tripod üzerinde yersel lazer tarayıcı ve taranan yapı" },
  },
  {
    slug: "drone-ile-haritalama",
    code: "UAV",
    title: "Drone İle Haritalama",
    summary:
      "İnsansız hava aracıyla planlı uçuş; hızlı mobilizasyon gerektiren orta ve küçük ölçekli sahalarda.",
    lead: "Sahaya bir günde inip veriyi aynı gün toplayabilen esnek çözüm.",
    intro: [
      "Drone ile haritalama, hava verisinin insansız bir platformla toplanmasıdır. Uçuş otonom yürür: saha sınırı, uçuş yüksekliği, binişim oranı ve kamera açısı önceden planlanır, araç bu planı takip ederek görüntüleri kaydeder.",
      "Yöntemin asıl avantajı ölçek ve hızdır. Birkaç yüz hektarlık bir saha için uçak organizasyonu gerekmez; ekip sabah sahada olur, gün içinde veri toplanır. Bu esneklik, kısa aralıklarla tekrarlanması gereken işlerde belirleyici olur.",
      "Toplanan görüntüler tek başına bir ürün değildir; fotogrametrik işlemeye girerek ortofoto, yüzey modeli ve nokta bulutuna dönüşür. Konum doğruluğu için sahada yer kontrol noktası tesis edilir veya RTK/PPK destekli uçuş yapılır.",
    ],
    steps: [
      {
        title: "İzin ve saha keşfi",
        body: "Uçuş bölgesinin hava sahası durumu kontrol edilir, gerekli izinler alınır. Kalkış-iniş noktaları ve engeller belirlenir.",
      },
      {
        title: "Yer kontrol noktası tesisi",
        body: "Saha içine dengeli dağılmış kontrol noktaları işaretlenir ve hassas GNSS ile ölçülür. RTK/PPK kullanılan işlerde nokta sayısı azaltılır ama doğrulama için bir kısmı korunur.",
      },
      {
        title: "Otonom uçuş",
        body: "Planlanan şeritler binişimli uçulur. Alanın büyüklüğüne göre birden fazla batarya ve uçuş bloğu kullanılır.",
      },
      {
        title: "Veri kontrolü",
        body: "Sahadan ayrılmadan görüntü bütünlüğü, binişim ve netlik kontrol edilir; eksik varsa aynı gün tamamlanır.",
      },
    ],
    useCases: [
      "Küçük ve orta ölçekli sahaların hızlı haritalanması",
      "Şantiye ilerleme takibi için dönemsel uçuşlar",
      "Maden ve stok sahalarında periyodik ölçüm",
      "Afet sonrası hızlı durum tespiti",
      "Tarım alanlarında sezon içi izleme",
    ],
    outputs: ["Georeferanslı görüntü seti", "Uçuş ve kapsama raporu", "Yer kontrol noktası ölçüm föyü"],
    spec: { label: "Günlük kapsama", value: "300–600 ha" },
    details: [
      { label: "Günlük kapsama", value: "300–600 ha (arazi ve yüksekliğe göre)" },
      { label: "Yer örnekleme aralığı", value: "1–5 cm/piksel" },
      { label: "Binişim", value: "Boyuna %75–80, enine %65–70" },
      { label: "Konumlandırma", value: "Yer kontrol noktası veya RTK/PPK" },
      { label: "Teslim formatları", value: "JPG/TIF görüntü seti, uçuş logu" },
    ],
    faq: [
      {
        q: "Drone uçuşu için izin gerekiyor mu?",
        a: "Evet. Türkiye'de insansız hava araçları Sivil Havacılık Genel Müdürlüğü düzenlemelerine tabidir; araç ve pilot kayıtlı olmalı, uçuş bölgesine göre gerekli izinler alınmalıdır. İzin süreci saha planlamasının parçası olarak yürütülür.",
      },
      {
        q: "Yer kontrol noktası olmadan ölçüm yapılabilir mi?",
        a: "RTK/PPK destekli sistemlerle kontrol noktası sayısı belirgin şekilde azaltılabilir. Yine de sonucun bağımsız olarak doğrulanabilmesi için sahada birkaç kontrol noktası ölçülmesi önerilir; doğruluk raporu bu noktalara dayanır.",
      },
      {
        q: "Hangi hava koşullarında uçulamaz?",
        a: "Yağış, kuvvetli rüzgâr ve çok düşük görüş uçuşu engeller. Fotogrametrik iş için ayrıca güneş açısı ve gölge durumu önemlidir; sert gölge veren saatler tercih edilmez.",
      },
    ],
    icon: "M6 6l3 3 M18 6l-3 3 M6 18l3-3 M18 18l-3-3 M9 9h6v6H9z M6 6m-2 0a2 2 0 104 0 2 2 0 10-4 0 M18 6m-2 0a2 2 0 104 0 2 2 0 10-4 0 M6 18m-2 0a2 2 0 104 0 2 2 0 10-4 0 M18 18m-2 0a2 2 0 104 0 2 2 0 10-4 0",
    media: { kind: "video", alt: "Saha üzerinde planlı uçuş yapan insansız hava aracı" },
  },
  {
    slug: "fotogrametrik-haritalama",
    code: "PHG",
    title: "Fotogrametrik Haritalama",
    summary:
      "Yüksek binişimli görüntülerden georeferanslı ortofoto ve üç boyutlu yüzey üretimi.",
    lead: "Görüntüden ölçülebilir harita üreten, en yaygın kullanılan yöntem.",
    intro: [
      "Fotogrametri, aynı noktayı farklı açılardan gören görüntüler arasındaki geometrik ilişkiden üç boyutlu konum çıkarma yöntemidir. Yeterli binişimle çekilmiş bir görüntü seti, işleme sonunda arazinin ölçülebilir bir kopyasına dönüşür.",
      "Sürecin belkemiği dengelemedir: görüntülerin birbirine ve yer kontrol noktalarına göre konumu çözülür, kamera iç geometrisi hesaba katılır ve tüm blok tek bir koordinat sistemine oturtulur. Doğruluk bu adımda kazanılır; sonrasında üretilen her ürün bu dengelemenin kalitesini taşır.",
      "Çıktı yalnızca güzel bir görüntü değildir. Ortofoto, üzerinde mesafe ve alan ölçülebilen, kadastro paftasıyla çakıştırılabilen bir haritadır. Yanında üretilen yüzey modeli ve nokta bulutu ile hacim, eğim ve kesit hesapları yapılabilir.",
    ],
    steps: [
      {
        title: "Uçuş ve görüntü toplama",
        body: "Alanın büyüklüğüne göre insansız hava aracı veya uçakla, planlanan binişim oranlarında görüntü toplanır.",
      },
      {
        title: "Blok dengeleme",
        body: "Görüntüler bağ noktaları ve yer kontrol noktalarıyla dengelenir; kamera kalibrasyonu çözülür ve blok ülke koordinat sistemine bağlanır.",
      },
      {
        title: "Yoğun eşleme",
        body: "Dengelenmiş bloktan yoğun nokta bulutu ve yüzey modeli üretilir; yapı, bitki ve zemin ayrımı yapılır.",
      },
      {
        title: "Ortofoto ve doğruluk raporu",
        body: "Yüzey modeli üzerinden görüntüler düşeyleştirilip mozaiklenir. Bağımsız kontrol noktalarında ölçülen sapmalar raporlanır.",
      },
    ],
    useCases: [
      "Halihazır harita üretimine altlık oluşturma",
      "Kadastro ve imar çalışmalarında güncel görüntü",
      "Maden ve hafriyat sahalarında hacim hesabı",
      "Şantiye durum belgelemesi",
      "Kıyı ve havza planlamasında güncel yüzey",
    ],
    outputs: ["Ortofoto (GeoTIFF)", "Sayısal yüzey modeli (DSM)", "Yoğun nokta bulutu (LAS)"],
    spec: { label: "Konum doğruluğu", value: "± 2–3 cm" },
    details: [
      { label: "Konum doğruluğu", value: "± 2–3 cm (yer kontrol noktalı)" },
      { label: "Yer örnekleme aralığı", value: "1–5 cm/piksel" },
      { label: "Binişim", value: "Boyuna %75–80, enine %65–70" },
      { label: "Koordinat sistemi", value: "ITRF / TUREF, ülke projeksiyonu" },
      { label: "Teslim formatları", value: "GeoTIFF, LAS, DWG, DXF" },
    ],
    faq: [
      {
        q: "Ortofoto ile uydu görüntüsü arasındaki fark nedir?",
        a: "Ortofoto, sahanın kendi uçuşunda toplanmış ve yer kontrol noktalarıyla dengelenmiş görüntüsüdür; çözünürlüğü santimetre mertebesinde ve tarihi bellidir. Uydu görüntüsü genellikle metre mertebesinde çözünürlüğe sahiptir ve çekim tarihi üzerinde denetiminiz yoktur.",
      },
      {
        q: "Fotogrametri ormanlık alanda kullanılabilir mi?",
        a: "Kısıtlı olarak. Görüntü yalnızca görünen yüzeyi ölçtüğü için ağaç örtüsü altındaki zemin çıkarılamaz; bu durumda üretilen model arazi değil bitki örtüsü yüzeyidir. Zemin gerekiyorsa LiDAR tercih edilir.",
      },
      {
        q: "Doğruluk neye bağlı?",
        a: "Üç şeye: uçuş yüksekliğine bağlı yer örnekleme aralığına, yer kontrol noktalarının sayısı ve dağılımına, bir de dengeleme kalitesine. Her teslimde bağımsız kontrol noktalarında ölçülen sapmalar rapor edilir; doğruluk iddiası bu ölçüme dayanır.",
      },
    ],
    icon: "M4 4h11v11H4z M9 9h11v11H9z",
    media: { kind: "image", alt: "Binişimli hava görüntülerinden üretilmiş ortofoto" },
  },
  {
    slug: "halihazir-harita-uretimi",
    code: "HHT",
    title: "Halihazır Harita Üretimi",
    summary:
      "İmar planlarına altlık oluşturan, kurum standartlarına uygun büyük ölçekli harita üretimi.",
    lead: "Planlama ve ruhsat süreçlerinin resmî altlığı; ölçümden onaya kadar.",
    intro: [
      "Halihazır harita, bir alanın mevcut durumunu — yapılar, yollar, altyapı, arazi örtüsü ve yükseklik bilgisi — belirli bir ölçekte ve kurum standardında gösteren temel haritadır. İmar planı, ruhsat ve kamulaştırma süreçleri bu altlığa dayanır.",
      "Üretim yalnızca teknik bir ölçüm değil, aynı zamanda bir uygunluk sürecidir. Nokta ölçümü, çizim, katman düzeni ve pafta bölümlemesi ilgili kurumun teknik şartnamesine göre yapılır; teslim edilen dosya kontrol sürecinden geçerek onaylanır.",
      "Veri toplama hava yöntemleriyle yapılır, ancak detayların bir bölümü yersel ölçümle tamamlanır: ağaç altında kalan sınırlar, altyapı kapakları, kot alınması gereken noktalar. İki verinin birleşimi haritanın bütününü oluşturur.",
    ],
    steps: [
      {
        title: "Nirengi ve kontrol ağı",
        body: "Alanın ülke koordinat sistemine bağlanması için kontrol noktaları tesis edilir ve hassas GNSS ile ölçülür.",
      },
      {
        title: "Hava ve yersel ölçüm",
        body: "Fotogrametrik uçuş yapılır; hava verisinin göremediği detaylar yersel ölçümle tamamlanır.",
      },
      {
        title: "Çizim ve katmanlama",
        body: "Detaylar kurum şartnamesindeki katman, sembol ve öznitelik düzenine göre çizilir; yükseklik eğrileri üretilir.",
      },
      {
        title: "Kontrol ve onay",
        body: "Pafta bölümlemesi yapılır, iç kontrol tamamlanır ve dosya ilgili kuruma sunularak onay süreci yürütülür.",
      },
    ],
    useCases: [
      "İmar planı ve plan değişikliği altlığı",
      "Yapı ruhsatı süreçleri",
      "Kamulaştırma ve arazi toplulaştırma",
      "Belediye altyapı projeleri",
      "Organize sanayi bölgesi planlaması",
    ],
    outputs: ["Halihazır harita (DWG/DXF)", "Nokta koordinat föyü", "Kurum onay dosyası"],
    spec: { label: "Ölçek", value: "1/1000 – 1/5000" },
    details: [
      { label: "Ölçek", value: "1/1000, 1/2000, 1/5000" },
      { label: "Koordinat sistemi", value: "TUREF / ITRF, ülke projeksiyonu" },
      { label: "Yükseklik", value: "Eşyükselti eğrileri ve kot noktaları" },
      { label: "Standart", value: "BÖHHBÜY ve kurum teknik şartnamesi" },
      { label: "Teslim formatları", value: "DWG, DXF, NETCAD, PDF pafta" },
    ],
    faq: [
      {
        q: "Halihazır harita ile ortofoto aynı şey mi?",
        a: "Hayır. Ortofoto düşeyleştirilmiş bir görüntüdür; halihazır harita ise bu görüntü ve ölçümlerden çıkarılmış, katmanlanmış ve kurum standardına göre çizilmiş vektör bir üründür. Ortofoto çoğu zaman halihazır haritanın altlığıdır.",
      },
      {
        q: "Üretim ne kadar sürer?",
        a: "Alanın büyüklüğü, yapı yoğunluğu ve kurumun kontrol süresi belirleyicidir. Ölçüm ve çizim tarafı genellikle haftalarla ifade edilir; onay süresi kuruma bağlıdır ve planlamaya dahil edilir.",
      },
      {
        q: "Mevcut haritanın güncellenmesi mümkün mü?",
        a: "Evet. Elinizdeki halihazır harita altlık alınıp yalnızca değişen bölgeler yeniden ölçülerek güncelleme yapılabilir. Bu, tüm alanın yeniden üretilmesine göre belirgin şekilde hızlıdır.",
      },
    ],
    icon: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14",
    media: { kind: "image", alt: "Kurum standardında katmanlanmış halihazır harita paftası" },
  },
  {
    slug: "dijital-ikiz-3b-bim",
    code: "BIM",
    title: "Dijital İkiz & 3B Modelleme & BIM",
    summary:
      "Tesis, sanat yapısı ve kentsel dokunun ölçülebilir üç boyutlu modeli; mevcut yapının dijital ikizi.",
    lead: "Var olan yapının, üzerinde çalışılabilir bir dijital kopyası.",
    intro: [
      "Dijital ikiz, gerçek bir yapının ölçülmüş verisinden üretilen ve o yapının güncel durumunu temsil eden üç boyutlu modelidir. Tasarım modelinden farkı şudur: tasarım yapının nasıl olması gerektiğini, dijital ikiz nasıl olduğunu anlatır.",
      "Model, hava ve yersel taramanın birleşiminden üretilir. Nokta bulutu önce yüzey modeline, ardından ihtiyaca göre yapı elemanlarına ayrıştırılmış bir BIM modeline dönüştürülür — duvar, döşeme, kolon, boru gibi nesneler tanımlanır ve öznitelik taşır.",
      "Bu modelin değeri, üzerinde işlem yapılabilmesindedir: mevcut durum ile projenin karşılaştırılması, tadilat planlaması, hacim ve alan hesapları, tesis yönetimi. Ölçüsü belgelenmiş bir model, sonraki bütün kararların ortak zemini olur.",
    ],
    steps: [
      {
        title: "Veri toplama",
        body: "Yapı, hava ve yersel taramanın birleşimiyle taranır; içeride ve dışarıda gölgede kalan yüzey bırakılmaz.",
      },
      {
        title: "Kayıt ve temizleme",
        body: "Taramalar tek koordinat sisteminde birleştirilir, hareketli nesneler ve gürültü temizlenir.",
      },
      {
        title: "Modelleme",
        body: "Nokta bulutundan yüzey modeli veya yapı elemanlarına ayrıştırılmış BIM modeli üretilir; istenen detay seviyesi baştan belirlenir.",
      },
      {
        title: "Doğrulama ve teslim",
        body: "Model, kaynak nokta bulutuyla karşılaştırılarak sapmalar kontrol edilir ve hedef ortama uygun formatta teslim edilir.",
      },
    ],
    useCases: [
      "Mevcut yapının BIM ortamına aktarılması",
      "Tadilat ve yenileme projelerinde altlık",
      "Tesis ve ekipman envanteri",
      "Kentsel dönüşüm alanlarının üç boyutlu belgelenmesi",
      "Kültür varlıklarının dijital arşivi",
    ],
    outputs: ["Dokulu mesh (OBJ/FBX)", "3D Tiles (web görüntüleme)", "BIM modeli (IFC/RVT)"],
    spec: { label: "Doku çözünürlüğü", value: "1 cm" },
    details: [
      { label: "Doku çözünürlüğü", value: "1 cm" },
      { label: "Model detay seviyesi", value: "LOD 200–350 (talebe göre)" },
      { label: "Geometrik sapma", value: "± 1–3 cm" },
      { label: "Web görüntüleme", value: "3D Tiles, tarayıcıdan erişim" },
      { label: "Teslim formatları", value: "IFC, RVT, OBJ, FBX, 3D Tiles" },
    ],
    faq: [
      {
        q: "Dijital ikiz ile 3B model arasındaki fark nedir?",
        a: "3B model geometriyi anlatır. Dijital ikiz ise ölçülmüş gerçek duruma dayanır, öznitelik taşır ve güncellenebilir olması beklenir — yapı değiştikçe model de yeniden ölçülüp tazelenir.",
      },
      {
        q: "Model hangi detay seviyesinde üretiliyor?",
        a: "Detay seviyesi kullanım amacına göre belirlenir. Görselleştirme için yüzey modeli yeterken, tesis yönetimi veya tadilat projesi için elemanlara ayrıştırılmış ve öznitelikli bir BIM modeli gerekir. Seviye teklif aşamasında netleştirilir.",
      },
      {
        q: "Model tarayıcıdan görüntülenebilir mi?",
        a: "Evet. Üretilen model 3D Tiles formatına dönüştürülerek iş ortağımız Fixurelabs'in ürünü CartaX üzerinde yayınlanabilir; ekipler yazılım kurmadan tarayıcıdan inceleyip paylaşabilir.",
      },
    ],
    icon: "M12 3l8 4.5v9L12 21l-8-4.5v-9z M12 3v18 M4 7.5l8 4.5 8-4.5",
    media: { kind: "video", alt: "Nokta bulutundan üretilmiş üç boyutlu yapı modeli" },
  },
  {
    slug: "batimetrik-haritalama",
    code: "BAT",
    title: "Batimetrik Haritalama",
    summary:
      "Su altı topoğrafyasının ölçülmesi; liman, baraj, göl ve kıyı yapılarında derinlik modeli.",
    lead: "Su yüzeyinin altında kalan arazinin haritası.",
    intro: [
      "Batimetri, su altındaki yüzeyin derinlik ölçümüyle haritalanmasıdır. Tekneye monte edilen iskandil sistemi su içine ses dalgası gönderir; dalganın tabandan dönüş süresi derinliği verir. Tek ışınlı sistemler hat boyunca, çok ışınlı sistemler ise şerit halinde tarama yapar.",
      "Ölçüm, su seviyesinin sürekli değiştiği bir ortamda yapıldığı için gelgit ve seviye düzeltmesi sürecin ayrılmaz parçasıdır. Ayrıca ses hızının su sıcaklığı ve tuzluluğuna göre değişmesi hesaba katılır; bu düzeltmeler yapılmadan ham derinlik değeri güvenilir değildir.",
      "Sonuç, karadaki arazi modelinin su altındaki karşılığıdır. Kıyı yapılarında iki veri birleştirilerek kesintisiz bir yüzey elde edilir: kara tarafı hava yöntemleriyle, su tarafı batimetriyle ölçülür ve tek modelde buluşur.",
    ],
    steps: [
      {
        title: "Sefer planı",
        body: "Alanın derinlik aralığına ve istenen çözünürlüğe göre tarama hatları planlanır; sığ bölgeler için ayrı yaklaşım belirlenir.",
      },
      {
        title: "Ses hızı ve seviye ölçümü",
        body: "Su kolonunda ses hızı profili alınır, su seviyesi referans istasyonla sürekli kaydedilir.",
      },
      {
        title: "Tarama",
        body: "Planlanan hatlar binişimli taranır; konumlandırma GNSS ve hareket sensörüyle birlikte kaydedilir.",
      },
      {
        title: "İşleme ve model üretimi",
        body: "Gürültü temizlenir, düzeltmeler uygulanır ve derinlik modeli ile eş derinlik eğrileri üretilir.",
      },
    ],
    useCases: [
      "Liman ve marina derinlik kontrolü",
      "Baraj ve gölet sediment birikim takibi",
      "Kıyı yapılarında tasarım altlığı",
      "Tarama (dredging) öncesi ve sonrası hacim hesabı",
      "Nehir yatağı ve taşkın çalışmaları",
    ],
    outputs: ["Derinlik modeli (grid)", "Eş derinlik eğrileri", "Hacim ve tarama raporu"],
    spec: { label: "Derinlik hassasiyeti", value: "± 5 cm" },
    details: [
      { label: "Derinlik hassasiyeti", value: "± 5 cm (sığ su, düzeltilmiş)" },
      { label: "Sistem", value: "Tek ışınlı / çok ışınlı iskandil" },
      { label: "Düzeltmeler", value: "Ses hızı, gelgit/seviye, hareket" },
      { label: "Kara-su birleşimi", value: "Hava verisiyle kesintisiz yüzey" },
      { label: "Teslim formatları", value: "XYZ, GeoTIFF, DWG, S-57" },
    ],
    faq: [
      {
        q: "Bulanık suda ölçüm yapılabilir mi?",
        a: "Evet. Akustik ölçüm suyun berraklığından etkilenmez; bu yönüyle optik yöntemlerden ayrılır. Ancak yoğun sediment ve gaz kabarcığı sinyali zayıflatabilir, bu durumda hat sıklığı artırılır.",
      },
      {
        q: "Çok sığ bölgeler nasıl ölçülüyor?",
        a: "Teknenin giremediği sığlıklarda insansız su üstü aracı veya kıyı tarafında hava yöntemleri devreye girer. Amaç kara ile su verisi arasında boşluk bırakmamaktır.",
      },
      {
        q: "Dönemsel ölçümle sediment birikimi hesaplanabilir mi?",
        a: "Evet, bu en yaygın kullanımlardan biridir. Aynı alanın farklı tarihlerdeki derinlik modelleri karşılaştırılarak birikme veya aşınma hacmi sayısal olarak raporlanır.",
      },
    ],
    icon: "M3 6c3-2 6 2 9 0s6-2 9 0 M12 9v7 M9 16h6 M3 20h18",
    media: { kind: "image", alt: "Su altı derinlik modeli ve eş derinlik eğrileri" },
  },
  {
    slug: "cografi-bilgi-sistemleri",
    code: "GIS",
    title: "Coğrafi Bilgi Sistemleri",
    summary:
      "Ham coğrafi verinin kurum standardına uygun, sorgulanabilir bir veri tabanına dönüştürülmesi.",
    lead: "Ölçülen verinin, kurumun kendi sisteminde yaşayan bilgiye dönüşmesi.",
    intro: [
      "Coğrafi bilgi sistemi, konumu olan verinin saklandığı, sorgulandığı ve analiz edildiği yapıdır. Bir harita dosyası tek başına CBS değildir; veri katmanlara ayrılmış, her nesne öznitelik taşıyor ve sorgulanabiliyorsa CBS'den söz edilir.",
      "Sahadan gelen ham veri — nokta bulutu, ortofoto, ölçüm dosyaları — doğrudan bu yapıya girmez. Önce sınıflandırılır, topolojisi düzeltilir, öznitelik şeması tanımlanır ve kurumun kullandığı standarda uyarlanır. Bu dönüşüm olmadan veri arşivde kalır, işe yaramaz.",
      "Kurulan yapı yalnızca bugünü değil, güncellenebilirliği de gözetir: yeni ölçümlerin aynı şemaya girebilmesi, katman sürümlerinin izlenebilmesi ve verinin web servisleri üzerinden diğer birimlerle paylaşılabilmesi tasarımın parçasıdır.",
    ],
    steps: [
      {
        title: "Veri modeli tasarımı",
        body: "Kurumun ihtiyacına ve ilgili standarda göre katmanlar, öznitelik alanları ve ilişkiler tanımlanır.",
      },
      {
        title: "Veri dönüşümü",
        body: "Mevcut ve yeni ölçüm verisi tanımlı şemaya aktarılır; koordinat sistemi ve birimler birleştirilir.",
      },
      {
        title: "Topoloji ve kalite kontrol",
        body: "Boşluk, örtüşme ve bağlantı hataları giderilir; öznitelik bütünlüğü denetlenir.",
      },
      {
        title: "Servis ve paylaşım",
        body: "Veri tabanı kurum sistemine bağlanır; gerekirse web harita servisi olarak yayınlanır.",
      },
    ],
    useCases: [
      "Belediye altyapı ve varlık envanteri",
      "Kurum içi harita servisi kurulumu",
      "Mevcut arşiv verisinin standarda taşınması",
      "Saha ekipleri için sorgulanabilir veri tabanı",
      "Kurumlar arası veri paylaşımı",
    ],
    outputs: ["Vektör katmanlar", "Öznitelik veri tabanı", "Web harita servisi (WMS/WFS)"],
    spec: { label: "Standart", value: "TUCBS / INSPIRE uyumlu" },
    details: [
      { label: "Standart", value: "TUCBS, INSPIRE, kurum şeması" },
      { label: "Veri tabanı", value: "PostGIS, Geodatabase" },
      { label: "Servis", value: "WMS, WFS, WMTS" },
      { label: "Koordinat sistemi", value: "TUREF / ITRF dönüşümleri" },
      { label: "Teslim formatları", value: "GPKG, SHP, GeoJSON, SQL yedeği" },
    ],
    faq: [
      {
        q: "Mevcut CAD arşivimiz CBS'ye taşınabilir mi?",
        a: "Evet. CAD çizimleri katman ve blok yapısına göre çözümlenip vektör katmanlara ve özniteliklere dönüştürülür. Bu dönüşümde en çok emek isteyen kısım topoloji hatalarının giderilmesi ve öznitelik eşleştirmesidir.",
      },
      {
        q: "TUCBS uyumu ne anlama geliyor?",
        a: "Türkiye Ulusal Coğrafi Bilgi Sistemi, kurumların ürettiği coğrafi verinin ortak bir şema ve tanım kümesiyle üretilmesini öngörür. Uyumlu üretilen veri, kurumlar arasında dönüşüm gerektirmeden paylaşılabilir.",
      },
      {
        q: "Veriyi kendi sunucumuzda tutabilir miyiz?",
        a: "Evet. Veri tabanı kurumun kendi altyapısına kurulabilir; kurulum, şema ve yedekleme dokümantasyonu teslimin parçasıdır.",
      },
    ],
    icon: "M12 3l9 5-9 5-9-5z M3 13l9 5 9-5 M3 17l9 5 9-5",
    media: { kind: "image", alt: "Katmanlara ayrılmış coğrafi veri tabanı görünümü" },
  },
  {
    slug: "cografi-analizler",
    code: "ANL",
    title: "Coğrafi Analizler",
    summary:
      "Üretilen veri üzerinde karar destek çalışmaları: eğim, görüş, akış, uygunluk ve değişim analizleri.",
    lead: "Verinin soruya cevap verdiği aşama.",
    intro: [
      "Ölçüm ve üretim aşaması sahanın ne olduğunu söyler; analiz aşaması ise sorulan soruya cevap verir. Nereye yapılmalı, su nereye akar, hangi noktadan nereler görünür, geçen yıla göre ne değişti — bunların hepsi aynı veri üzerinde farklı analizlerle çözülür.",
      "Analizler üretilen yüzey modeli ve vektör katmanlar üzerinde yürür. Eğim ve bakı hesabı arazi modelinden; görüş analizi yükseklik verisinden; akış ve havza analizi hidrolojik olarak düzeltilmiş yüzeyden; değişim analizi ise iki farklı tarihli veri setinin karşılaştırılmasından çıkar.",
      "Çıktı bir harita olduğu kadar bir rapordur: hangi varsayımlarla, hangi veriyle ve hangi hata payıyla çalışıldığı yazılır. Karar bu belgeye dayanacağı için yöntemin izlenebilir olması sonucun kendisi kadar önemlidir.",
    ],
    steps: [
      {
        title: "Soru ve kriterlerin tanımı",
        body: "Analizin cevaplayacağı soru ve karar kriterleri birlikte netleştirilir; eşik değerler baştan yazılır.",
      },
      {
        title: "Veri hazırlığı",
        body: "Yüzey modeli hidrolojik olarak düzeltilir, katmanlar ortak koordinat ve çözünürlüğe getirilir.",
      },
      {
        title: "Analiz",
        body: "Eğim, bakı, görüş, akış, uygunluk veya değişim analizi yürütülür; ara sonuçlar kontrol edilir.",
      },
      {
        title: "Raporlama",
        body: "Sonuç haritaları, kullanılan yöntem ve hata payı bir raporda toplanır; ham analiz verisi de teslim edilir.",
      },
    ],
    useCases: [
      "Güneş ve rüzgâr santrali saha uygunluk analizi",
      "Taşkın ve akış modellemesi için havza çalışması",
      "Görüş analizi ve baz istasyonu planlaması",
      "Dönemsel değişim ve hacim karşılaştırması",
      "Heyelan ve erozyon riski değerlendirmesi",
    ],
    outputs: ["Eğim ve bakı haritaları", "Görüş ve akış analizi", "Dönemsel değişim raporu"],
    spec: { label: "Analiz çözünürlüğü", value: "Grid tabanlı, 5 cm'e kadar" },
    details: [
      { label: "Analiz çözünürlüğü", value: "Veri kalitesine göre 5 cm–1 m grid" },
      { label: "Eğim / bakı", value: "Derece veya yüzde, sınıflandırılmış" },
      { label: "Değişim analizi", value: "İki tarihli yüzey farkı, hacim raporu" },
      { label: "Hidroloji", value: "Akış yönü, birikim, havza sınırı" },
      { label: "Teslim formatları", value: "GeoTIFF, SHP, PDF rapor" },
    ],
    faq: [
      {
        q: "Analiz için elimizde veri yoksa ne olur?",
        a: "Analiz her zaman bir veri setine dayanır. Elinizde uygun çözünürlükte veri yoksa önce ölçüm aşaması planlanır; mevcut açık veri kaynakları yeterliyse onlarla da çalışılabilir, ancak bu durumda hata payı raporda açıkça belirtilir.",
      },
      {
        q: "Değişim analizi için iki ölçüm arasında ne kadar süre olmalı?",
        a: "Süre, izlenen olgunun hızına bağlıdır. Şantiye ilerlemesinde haftalık, maden sahasında aylık, doğal süreçlerde yıllık aralıklar yaygındır. Önemli olan iki ölçümün aynı kontrol ağına bağlı olması; aksi halde fark ölçülen değişim değil, ölçüm hatası olur.",
      },
      {
        q: "Sonuçlar kendi sistemimizde kullanılabilir mi?",
        a: "Evet. Analiz çıktıları standart raster ve vektör formatlarda teslim edilir; mevcut CBS ortamınıza doğrudan girer.",
      },
    ],
    icon: "M4 20V4 M4 20h16 M7 16l4-5 3 3 5-7",
    media: { kind: "image", alt: "Eğim ve akış analizi sonucunda üretilmiş tematik harita" },
  },
  {
    slug: "yazilim",
    code: "SFT",
    title: "Yazılım",
    summary:
      "Üretilen coğrafi verinin görüntülenmesi ve paylaşılması için yazılım çözümleri.",
    lead: "Teslim edilen verinin dosya olarak kalmayıp kullanılabilir hale gelmesi.",
    intro: [
      "Coğrafi veri üretiminin en sık takıldığı yer teslimden sonrasıdır: gigabaytlarca nokta bulutu ve ortofoto, açmak için özel yazılım ve güçlü donanım isteyen dosyalar olarak arşive girer. Veriyi görmesi gereken kişilerin çoğu bu araçlara sahip değildir.",
      "İş ortağımız Fixurelabs'in ürünü CartaX bu boşluğu kapatır. Teslim edilen ortofoto, nokta bulutu ve 3B modeller tarayıcı üzerinden görüntülenebilir; ekipler veriyi indirmeden inceleyebilir, ölçüm alabilir ve bağlantı paylaşarak aynı sahayı birlikte konuşabilir.",
      "İhtiyaç bunun ötesine geçtiğinde — kurumun kendi sistemine entegrasyon, özel görüntüleme akışı veya veri servisleri — çözüm proje bazlı geliştirilir.",
    ],
    steps: [
      {
        title: "İhtiyacın tanımı",
        body: "Veriyi kimin, hangi sıklıkta ve ne amaçla göreceği belirlenir; erişim ve paylaşım kuralları netleştirilir.",
      },
      {
        title: "Veri hazırlığı",
        body: "Üretilen veri web görüntülemeye uygun formatlara dönüştürülür (3D Tiles, karo görüntü servisleri).",
      },
      {
        title: "Yayın",
        body: "Veri CartaX üzerinde yayınlanır; ekip üyeleri ve paydaşlar için erişim tanımlanır.",
      },
      {
        title: "Entegrasyon",
        body: "Gerekiyorsa kurumun mevcut sistemine bağlantı veya özel geliştirme yapılır.",
      },
    ],
    useCases: [
      "Teslim verisinin ekip içinde paylaşılması",
      "Paydaşlara kurulum gerektirmeyen erişim",
      "Saha ve ofis arasında ortak görüntüleme",
      "Kurum sistemine veri entegrasyonu",
      "Dönemsel verilerin tek yerde karşılaştırılması",
    ],
    outputs: ["CartaX üzerinde yayın", "Ekip içi paylaşım ve yorum", "Kurum sistemine entegrasyon"],
    spec: { label: "Erişim", value: "Tarayıcı, kurulum gerektirmez" },
    details: [
      { label: "Erişim", value: "Tarayıcı üzerinden, kurulum yok" },
      { label: "Desteklenen veri", value: "Ortofoto, nokta bulutu, 3B model" },
      { label: "Paylaşım", value: "Bağlantı ile, yetki tanımlı" },
      { label: "İş ortağı", value: "Fixurelabs — CartaX" },
      { label: "Entegrasyon", value: "Proje bazlı geliştirme" },
    ],
    faq: [
      {
        q: "CartaX nedir?",
        a: "CartaX, iş ortağımız Fixurelabs tarafından geliştirilen coğrafi veri görüntüleme ve paylaşım platformudur. Ortofoto, nokta bulutu ve 3B modellerin tarayıcı üzerinden, yazılım kurulmadan incelenmesini sağlar.",
      },
      {
        q: "Veriyi görmek için yazılım satın almamız gerekiyor mu?",
        a: "Hayır. Yayınlanan veri bağlantı üzerinden tarayıcıda açılır; görüntülemek için ek yazılım veya güçlü donanım gerekmez. Ham dosyalar ayrıca standart formatlarda teslim edilir.",
      },
      {
        q: "Verimiz kimlerle paylaşılıyor?",
        a: "Erişim yetkisi tamamen kurumdadır. Paylaşım bağlantıları yetki tanımlı olarak üretilir; veriye kimin erişeceğine siz karar verirsiniz.",
      },
    ],
    icon: "M9 6l-5 6 5 6 M15 6l5 6-5 6",
    media: { kind: "video", alt: "CartaX üzerinde tarayıcıdan görüntülenen nokta bulutu" },
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
