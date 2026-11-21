import { cache } from "react";
import { unstable_cache } from "next/cache";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  leads,
  properties,
  testimonials,
  type Property,
  type Testimonial,
} from "@/db/schema";
import { categories, parsePriceBand, type SortValue } from "@/lib/catalog";
import { demoTestimonials } from "@/data/demo-testimonials";

/* ------------------------------------------------------------------ */
/* Consultas                                                           */
/* ------------------------------------------------------------------ */

export type PropertyFilters = {
  local?: string;
  tipo?: string;
  finalidade?: string;
  preco?: string;
  quartos?: string;
  categoria?: string;
  ordem?: string;
};

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export function filterProperties(list: Property[], f: PropertyFilters): Property[] {
  const q = f.local ? norm(f.local) : "";
  const { min, max } = parsePriceBand(f.preco);
  const beds = f.quartos ? Number(f.quartos) : 0;
  const category = categories.find((c) => c.slug === f.categoria);

  const result = list.filter((p) => {
    if (q && !norm(`${p.neighborhood} ${p.city} ${p.title}`).includes(q)) return false;
    if (f.tipo && p.type !== f.tipo) return false;
    if (f.finalidade && p.purpose !== f.finalidade) return false;
    if (min !== undefined && p.price < min) return false;
    if (max !== undefined && p.price >= max) return false;
    if (beds && p.bedrooms < beds) return false;
    if (category && !category.match(p)) return false;
    return true;
  });

  const sort = (f.ordem as SortValue | undefined) ?? "recentes";
  return result.sort((a, b) => {
    switch (sort) {
      case "menor-preco":
        return a.price - b.price;
      case "maior-preco":
        return b.price - a.price;
      case "maior-area":
        return b.area - a.area;
      default:
        return (
          Number(b.featured) - Number(a.featured) ||
          b.createdAt.getTime() - a.createdAt.getTime() ||
          b.id - a.id
        );
    }
  });
}

/** Cache de 5 min, invalidado pelo admin (tag "properties"). O cache serializa em JSON, então as datas voltam como texto. */
const cachedPublished = unstable_cache(
  async () =>
    db
      .select()
      .from(properties)
      .where(eq(properties.published, true))
      .orderBy(desc(properties.createdAt), desc(properties.id)),
  ["properties-published"],
  { tags: ["properties"], revalidate: 300 },
);

const publishedList = cache(async (): Promise<Property[]> =>
  (await cachedPublished()).map((p) => ({
    ...p,
    createdAt: new Date(p.createdAt),
    updatedAt: new Date(p.updatedAt),
  })),
);

export async function getProperties(filters: PropertyFilters = {}): Promise<Property[]> {
  return filterProperties(await publishedList(), filters);
}

export async function getFeaturedProperties(limit = 6): Promise<Property[]> {
  const list = await publishedList();
  const featured = list.filter((p) => p.featured);
  const rest = list.filter((p) => !p.featured);
  return [...featured, ...rest].slice(0, limit);
}

export const getPropertyBySlug = cache(async (slug: string): Promise<Property | null> => {
  const list = await publishedList();
  return list.find((p) => p.slug === slug) ?? null;
});

export async function getPropertyByCode(code: string): Promise<Property | null> {
  const list = await publishedList();
  return list.find((p) => p.code === code) ?? null;
}

export async function getSimilarProperties(property: Property, limit = 3): Promise<Property[]> {
  const list = (await publishedList()).filter((p) => p.id !== property.id);
  const score = (p: Property) =>
    (p.purpose === property.purpose ? 4 : 0) +
    (p.type === property.type ? 3 : 0) +
    (p.neighborhood === property.neighborhood ? 2 : 0) +
    (p.city === property.city ? 1 : 0);
  return list.sort((a, b) => score(b) - score(a)).slice(0, limit);
}

export async function getLocations(): Promise<string[]> {
  const list = await publishedList();
  const set = new Set<string>();
  for (const p of list) {
    set.add(p.neighborhood);
    set.add(p.city);
  }
  return [...set].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export async function getCategoryCounts(): Promise<Record<string, number>> {
  const list = await publishedList();
  return Object.fromEntries(
    categories.map((c) => [c.slug, list.filter((p) => c.match(p)).length]),
  );
}

export async function getNeighborhoodCounts(
  neighborhoods: readonly string[],
): Promise<Record<string, number>> {
  const list = await publishedList();
  return Object.fromEntries(
    neighborhoods.map((n) => [
      n,
      list.filter((p) => norm(`${p.neighborhood} ${p.city} ${p.title}`).includes(norm(n))).length,
    ]),
  );
}

/** Depoimentos ativos; se o banco estiver inacessível, usa os de demonstração. */
const cachedTestimonials = unstable_cache(
  async () =>
    db
      .select()
      .from(testimonials)
      .where(eq(testimonials.active, true))
      .orderBy(desc(testimonials.createdAt), desc(testimonials.id)),
  ["testimonials-active"],
  { tags: ["testimonials"], revalidate: 300 },
);

export async function getActiveTestimonials(): Promise<Testimonial[]> {
  try {
    return (await cachedTestimonials()).map((t) => ({ ...t, createdAt: new Date(t.createdAt) }));
  } catch (error) {
    console.error("[db] não foi possível carregar os depoimentos:", error);
    const now = new Date();
    return demoTestimonials.map((t, i) => ({ ...t, id: -(i + 1), createdAt: now }));
  }
}

export async function saveLead(input: {
  name: string;
  phone: string;
  interest: string;
  message?: string | null;
  propertyCode?: string | null;
  source?: string | null;
}): Promise<boolean> {
  try {
    await db.insert(leads).values({
      name: input.name,
      phone: input.phone,
      interest: input.interest,
      message: input.message || null,
      propertyCode: input.propertyCode || null,
      source: input.source || null,
    });
    return true;
  } catch (error) {
    console.error("[db] não foi possível salvar o contato:", error);
    return false;
  }
}
