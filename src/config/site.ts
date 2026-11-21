/**
 * CONFIGURAÇÃO DO CORRETOR — Mattheus Neves
 * ------------------------------------------------------------------
 * Dados reais obtidos do Instagram (@mattheusnevescorretor) e do Linktree
 * (linktr.ee/mattheusneves). Todos podem ser sobrescritos por variáveis de
 * ambiente (.env), sem alterar o código:
 *
 *   NEXT_PUBLIC_BROKER_NAME   Nome completo do corretor
 *   NEXT_PUBLIC_BROKER_CRECI  Ex.: "CRECI-PE 12345-F"  ← AINDA NÃO INFORMADO
 *   NEXT_PUBLIC_WHATSAPP      Somente números com DDI, ex.: 5581999999999
 *   NEXT_PUBLIC_INSTAGRAM     Usuário sem @
 *   NEXT_PUBLIC_EMAIL         E-mail profissional        ← AINDA NÃO INFORMADO
 *   NEXT_PUBLIC_SITE_URL      Endereço público do site (https://...)
 *   NEXT_PUBLIC_BROKER_PHOTO  Caminho/URL da foto profissional
 *   NEXT_PUBLIC_DEMO_MODE     "false" remove avisos de conteúdo-modelo na política de privacidade
 */

const name = process.env.NEXT_PUBLIC_BROKER_NAME || "Mattheus Neves";

const words = name.split(/\s+/).filter(Boolean);
const initials = (
  words.length > 1 ? `${words[0][0]}${words[words.length - 1][0]}` : name.slice(0, 2)
).toUpperCase();

/** Número do CRECI. Vazio enquanto não for informado pelo corretor. */
const creci = (process.env.NEXT_PUBLIC_BROKER_CRECI || "").trim();

export const site = {
  name,
  firstName: words[0] ?? name,
  initials,
  tagline: "Corretor de Imóveis",
  headline: "Médio e alto padrão · Recife e litoral sul",
  creci,
  /** Texto exibido nos pontos em que o registro profissional é obrigatório/visível. */
  creciLabel: creci || "CRECI-PE em atualização",
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP || "558199714699").replace(/\D/g, ""),
  /** Catálogo de imóveis disponíveis no WhatsApp Business (Linktree). */
  whatsappCatalog: "https://wa.me/c/558199714699",
  instagram: (process.env.NEXT_PUBLIC_INSTAGRAM || "mattheusnevescorretor").replace(/^@/, ""),
  threads: "mattheusnevescorretor",
  linktree: "https://linktr.ee/mattheusneves",
  email: process.env.NEXT_PUBLIC_EMAIL || "",
  city: "Recife",
  state: "PE",
  region: "Recife, Região Metropolitana e litoral sul de Pernambuco",
  experienceYears: 6,
  neighborhoods: ["Boa Viagem", "Piedade", "Candeias", "Paiva", "Muro Alto", "Carneiros"],
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  photo: process.env.NEXT_PUBLIC_BROKER_PHOTO || "/fotos/sobre.webp",
  demo: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",
  specialties: [
    "Médio e alto padrão",
    "Beira-mar e vista mar",
    "Recife e Região Metropolitana",
    "Litoral sul: Muro Alto e Carneiros",
    "Oportunidades exclusivas",
  ],
} as const;

/** " — CRECI-PE 12345-F" quando houver registro informado; vazio caso contrário. */
export const creciSuffix = (sep = " — ") => (site.creci ? `${sep}${site.creci}` : "");

export const navLinks = [
  { href: "/imoveis", label: "Imóveis" },
  { href: "/#regioes", label: "Regiões" },
  { href: "/#servicos", label: "Serviços" },
  { href: "/#sobre", label: "Sobre" },
  { href: "/#contato", label: "Contato" },
] as const;
