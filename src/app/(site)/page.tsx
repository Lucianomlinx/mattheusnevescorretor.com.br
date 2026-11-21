import type { Metadata } from "next";
import { creciSuffix, site } from "@/config/site";
import {
  getActiveTestimonials,
  getCategoryCounts,
  getFeaturedProperties,
  getLocations,
  getNeighborhoodCounts,
} from "@/lib/properties";
import { Hero } from "@/components/sections/Hero";
import { Featured } from "@/components/sections/Featured";
import { Regions } from "@/components/sections/Regions";
import { Categories } from "@/components/sections/Categories";
import { About } from "@/components/sections/About";
import { Services } from "@/components/sections/Services";
import { Differentials } from "@/components/sections/Differentials";
import { Testimonials } from "@/components/sections/Testimonials";
import { CtaSection } from "@/components/sections/CtaSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute: `${site.name} | Corretor de Imóveis — Recife, Boa Viagem, Piedade, Candeias, Paiva, Muro Alto e Carneiros`,
  },
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [featured, locations, counts, regionCounts, testimonials] = await Promise.all([
    getFeaturedProperties(6),
    getLocations(),
    getCategoryCounts(),
    getNeighborhoodCounts(site.neighborhoods),
    getActiveTestimonials(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: site.name,
    description: `Corretor de imóveis há ${site.experienceYears} anos, especializado em médio e alto padrão no Recife, Região Metropolitana e litoral sul de Pernambuco${creciSuffix(" · ")}.`,
    url: site.url,
    image: `${site.url}${site.photo}`,
    telephone: `+${site.whatsapp}`,
    ...(site.email ? { email: site.email } : {}),
    address: {
      "@type": "PostalAddress",
      addressLocality: site.city,
      addressRegion: site.state,
      addressCountry: "BR",
    },
    areaServed: site.neighborhoods.map((n) => ({ "@type": "Place", name: `${n}, Pernambuco` })),
    sameAs: [
      `https://instagram.com/${site.instagram}`,
      `https://www.threads.net/@${site.threads}`,
      site.linktree,
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero locations={locations} />
      <Featured properties={featured} />
      <Regions counts={regionCounts} />
      <Categories counts={counts} />
      <About />
      <Services />
      <Differentials />
      <Testimonials testimonials={testimonials} />
      <CtaSection />
    </>
  );
}
