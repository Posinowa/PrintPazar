// next.config.ts
import type { NextConfig } from "next";

const bucket = process.env.TEBI_BUCKET || "printpazar"; // .env.local'dan gelir

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Path-style: https://s3.tebi.io/<bucket>/...
      {
        protocol: "https",
        hostname: "s3.tebi.io",
        pathname: `/${bucket}/**`,
      },
      // Virtual-host style: https://<bucket>.s3.tebi.io/...
      {
        protocol: "https",
        hostname: `${bucket}.s3.tebi.io`,
        pathname: "/**",
      },
    ],
    // domains alternatifi kullanmayın; remotePatterns zaten daha kontrollü.
  },
};

export default nextConfig;
