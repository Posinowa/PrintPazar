import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Tebi.io'dan gelen görselleri next/image ile kullanabilmek için izin ver
    remotePatterns: [
      {
        protocol: "https",
        hostname: "s3.tebi.io",
        // İstersen sadece kendi bucket yolunu kısıtlayabilirsin:
        // pathname: "/marketplace-media/**",
      },
    ],
    // domains alternatif kısa yol (remotePatterns yerine kullanılabilir):
    // domains: ["s3.tebi.io"],
  },
};

export default nextConfig;
