import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/manrope";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./globals.css";
import { site } from "@/config/site";

const ogTitle = `Seu próximo imóvel começa com a escolha certa | ${site.name}`;
const ogImage = {
  url: "/og/mattheus-neves-og.jpg",
  width: 1200,
  height: 630,
  alt: `${site.name}, corretor de imóveis de médio e alto padrão em Recife e litoral sul`,
};

const description = `${site.name}, corretor de imóveis há ${site.experienceYears} anos, especializado em médio e alto padrão no Recife, Região Metropolitana e litoral sul de Pernambuco. Oportunidades exclusivas em Boa Viagem, Piedade, Candeias, Paiva, Muro Alto e Carneiros. Atendimento personalizado pelo WhatsApp.`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Corretor de Imóveis em Recife e Litoral Sul`,
    template: `%s | ${site.name}`,
  },
  description,
  keywords: [
    "corretor de imóveis Recife",
    "imóveis de alto padrão Recife",
    "imóveis Muro Alto",
    "imóveis Carneiros",
    "imóveis litoral sul Pernambuco",
    "apartamento Boa Viagem",
    "apartamento beira-mar Recife",
    "imóveis Piedade Jaboatão",
    "imóveis Candeias",
    "Reserva do Paiva",
    "lançamentos imobiliários Recife",
    "investimento imobiliário Recife",
    site.name,
  ],
  authors: [{ name: site.name }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: site.name,
    title: ogTitle,
    description,
    images: [ogImage],
  },
  twitter: { card: "summary_large_image", title: ogTitle, description, images: [ogImage.url] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#070f20",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
