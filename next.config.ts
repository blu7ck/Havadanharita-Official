import type { NextConfig } from "next";

/* Supabase Storage'daki gorseller next/image uzerinden gecerken host'un
   izinli olmasi gerekiyor. Host proje URL'sinden turetiliyor ki ortam
   degistiginde elle guncelleme gerekmesin. */
const supabaseHost = (() => {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!raw) return null;
  try {
    return new URL(raw).hostname;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /* Sitede karsiligi olmayan adresler (FTP ile eski hostinge yuklenen
     /BODRUM/..., /catab360/... gibi klasorler) 404 yerine eski hostingden
     getiriliyor. `fallback` sayfalar, dinamik rotalar ve public dosyalar
     kontrol edildikten SONRA devreye girer; sitenin kendi sayfalari
     etkilenmez. Ayrinti: src/app/eski-hosting/[...path]/route.ts */
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [{ source: "/:path*", destination: "/eski-hosting/:path*" }],
    };
  },
  experimental: {
    optimizePackageImports: ["@react-three/drei", "three"],
  },
  images: {
    remotePatterns: supabaseHost
      ? [
          {
            protocol: "https",
            hostname: supabaseHost,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
};

export default nextConfig;
