import Image from "next/image";

/**
 * "powered by Fixurelabs" atfı — sitenin yazılım tarafının imzası.
 *
 * Neden tek satır ve kart değil: eskiden Fixurelabs, referans şeridinde ve
 * /hizmetler/yazilim sayfasında "iş ortağı" kartı olarak, CartaX tanıtımıyla
 * birlikte duruyordu. Arama motorları ve yapay zekâ yanıtları bu anlatımdan
 * CartaX'i "Havadan Harita için yapılmış bir görüntüleyici" diye çıkarıyordu.
 * Sahip kararı (2026-11-21): kart ve CartaX metinleri kalktı, yerine yalnız bu
 * küçük wordmark atfı geldi. Gömülü görüntüleyicinin altındaki "CartaX ile
 * görüntüleyin" bağlantısı ayrıdır ve yerinde kalır.
 */
export function PoweredByFixurelabs({ className = "" }: { className?: string }) {
  return (
    <a
      href="https://fixurelabs.dev"
      target="_blank"
      rel="noreferrer noopener"
      data-lidar-target
      aria-label="Fixurelabs — yeni sekmede açılır"
      className={`inline-flex items-center gap-2 text-[0.625rem] uppercase tracking-[0.16em] text-smoke
                  transition-opacity hover:opacity-80 outline-none focus-visible:ring-2 focus-visible:ring-brand ${className}`}
    >
      <span>powered by</span>
      <Image
        src="/brand/fixurelabs-logo-signature.png"
        alt="Fixurelabs"
        width={2544}
        height={658}
        className="h-3.5 w-auto object-contain"
      />
    </a>
  );
}
