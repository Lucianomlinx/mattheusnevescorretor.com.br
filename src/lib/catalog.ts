export const propertyTypes = [
  { value: "apartamento", label: "Apartamento" },
  { value: "cobertura", label: "Cobertura" },
  { value: "casa", label: "Casa" },
  { value: "studio", label: "Studio" },
  { value: "terreno", label: "Terreno" },
] as const;

export function typeLabel(value: string): string {
  return propertyTypes.find((t) => t.value === value)?.label ?? value;
}

export const purposes = [
  { value: "venda", label: "Comprar", badge: "Venda" },
  { value: "aluguel", label: "Alugar", badge: "Aluguel" },
] as const;

export type Purpose = (typeof purposes)[number]["value"];

export function purposeBadge(value: string): string {
  return purposes.find((p) => p.value === value)?.badge ?? value;
}

type Band = { value: string; label: string };

export const priceBands: Record<Purpose, Band[]> = {
  venda: [
    { value: "0-500000", label: "Até R$ 500 mil" },
    { value: "500000-1000000", label: "R$ 500 mil a R$ 1 milhão" },
    { value: "1000000-2000000", label: "R$ 1 a R$ 2 milhões" },
    { value: "2000000-5000000", label: "R$ 2 a R$ 5 milhões" },
    { value: "5000000-", label: "Acima de R$ 5 milhões" },
  ],
  aluguel: [
    { value: "0-3000", label: "Até R$ 3 mil" },
    { value: "3000-6000", label: "R$ 3 mil a R$ 6 mil" },
    { value: "6000-12000", label: "R$ 6 mil a R$ 12 mil" },
    { value: "12000-", label: "Acima de R$ 12 mil" },
  ],
};

export function parsePriceBand(value?: string): { min?: number; max?: number } {
  if (!value) return {};
  const [a, b] = value.split("-");
  const min = a ? Number(a) : undefined;
  const max = b ? Number(b) : undefined;
  return {
    min: Number.isFinite(min) ? min : undefined,
    max: Number.isFinite(max) ? max : undefined,
  };
}

export const bedroomOptions = [
  { value: "1", label: "1+ quarto" },
  { value: "2", label: "2+ quartos" },
  { value: "3", label: "3+ quartos" },
  { value: "4", label: "4+ quartos" },
] as const;

export const sortOptions = [
  { value: "recentes", label: "Mais recentes" },
  { value: "menor-preco", label: "Menor preço" },
  { value: "maior-preco", label: "Maior preço" },
  { value: "maior-area", label: "Maior área" },
] as const;

export type SortValue = (typeof sortOptions)[number]["value"];

type CategoryInput = { type: string; tags: string[] };

export const categories = [
  {
    slug: "apartamentos",
    label: "Apartamentos",
    description: "Praticidade, segurança e localização privilegiada.",
    image: "/fotos/categorias/apartamentos.jpeg",
    match: (p: CategoryInput) => ["apartamento", "cobertura", "studio"].includes(p.type),
  },
  {
    slug: "casas",
    label: "Casas",
    description: "Espaço, privacidade e qualidade de vida para a família.",
    image: "/fotos/categorias/casas.jpeg",
    match: (p: CategoryInput) => p.type === "casa",
  },
  {
    slug: "alto-padrao",
    label: "Imóveis de alto padrão",
    description: "Residências exclusivas com acabamento e projeto singulares.",
    image: "/fotos/categorias/imoveis-de-alto-padrao.jpeg",
    match: (p: CategoryInput) => p.tags.includes("alto-padrao"),
  },
  {
    slug: "lancamentos",
    label: "Lançamentos",
    description: "Condições especiais e as melhores unidades na planta.",
    image: "/fotos/categorias/lancamentos.jpeg",
    match: (p: CategoryInput) => p.tags.includes("lancamento"),
  },
  {
    slug: "terrenos",
    label: "Terrenos",
    description: "O ponto de partida para construir o projeto dos seus sonhos.",
    image: "/fotos/categorias/terrenos.jpeg",
    match: (p: CategoryInput) => p.type === "terreno",
  },
  {
    slug: "investimento",
    label: "Oportunidades de investimento",
    description: "Imóveis selecionados pelo potencial de valorização e renda.",
    image: "/fotos/categorias/oportunidades-de-investimento.jpeg",
    match: (p: CategoryInput) => p.tags.includes("investimento"),
  },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];

export function getCategory(slug?: string) {
  return categories.find((c) => c.slug === slug);
}

export const tagOptions = [
  { value: "alto-padrao", label: "Alto padrão" },
  { value: "lancamento", label: "Lançamento" },
  { value: "investimento", label: "Investimento" },
] as const;
