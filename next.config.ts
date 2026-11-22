import type { NextConfig } from "next";

/**
 * URL pública absoluta, usada no preview de links (OpenGraph) e nas mensagens de WhatsApp.
 * Definida no build para valer igual no servidor e no navegador.
 * Ordem: NEXT_PUBLIC_SITE_URL → domínio de produção da Vercel → localhost.
 */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  env: { NEXT_PUBLIC_SITE_URL: siteUrl },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    qualities: [75, 95],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "midia.mattheusnevescorretor.com.br",
        pathname: "/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
