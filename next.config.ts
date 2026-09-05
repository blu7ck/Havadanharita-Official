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
