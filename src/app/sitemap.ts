import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getProperties } from "@/lib/properties";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const properties = (await getProperties()).filter((p) => !p.isDemo);
  return [
    { url: site.url, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/imoveis`, changeFrequency: "daily", priority: 0.9 },
    { url: `${site.url}/privacidade`, changeFrequency: "yearly", priority: 0.2 },
    ...properties.map((p) => ({
      url: `${site.url}/imoveis/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
