import { site } from "@/config/site";
import { priceText } from "@/lib/format";

export function waLink(message: string, number: string = site.whatsapp): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

type PropertyLike = {
  title: string;
  code: string;
  slug: string;
  neighborhood: string;
  city: string;
  purpose: string;
  price: number;
  priceFrom?: boolean;
};

export function propertyUrl(slug: string): string {
  return `${site.url}/imoveis/${slug}`;
}

export function propertyMessage(
  p: PropertyLike,
  intent: "interesse" | "visita" = "interesse",
  extra?: string,
): string {
  const lines = [
    intent === "visita"
      ? `Olá! Gostaria de agendar uma visita ao imóvel que vi no seu site:`
      : `Olá! Tenho interesse no imóvel que vi no seu site:`,
    "",
    `• ${p.title}`,
    `• ${p.neighborhood}, ${p.city}`,
    `• ${priceText(p)}`,
    `• Código: ${p.code}`,
    `• ${propertyUrl(p.slug)}`,
  ];
  if (extra) lines.push("", extra);
  return lines.join("\n");
}

export const generalMessage =
  "Olá! Estou navegando pelo seu site e gostaria de um atendimento personalizado sobre imóveis.";

export const serviceMessages = {
  comprar:
    "Olá! Quero comprar um imóvel e gostaria de um atendimento personalizado para encontrar opções alinhadas ao meu perfil e orçamento.",
  vender:
    "Olá! Quero vender meu imóvel e gostaria de conversar sobre uma estratégia para valorizá-lo e atrair compradores qualificados.",
  investir:
    "Olá! Quero investir em imóveis e gostaria de conhecer oportunidades com análise de localização e potencial de retorno.",
} as const;

export const interestOptions = [
  { value: "comprar", label: "Quero comprar um imóvel" },
  { value: "alugar", label: "Quero alugar um imóvel" },
  { value: "vender", label: "Quero vender meu imóvel" },
  { value: "investir", label: "Quero investir em imóveis" },
  { value: "visita", label: "Quero agendar uma visita" },
  { value: "outro", label: "Outro assunto" },
] as const;

export type Interest = (typeof interestOptions)[number]["value"];

const interestIntro: Record<Interest, string> = {
  comprar: "Tenho interesse em comprar um imóvel e gostaria de um atendimento personalizado.",
  alugar: "Estou procurando um imóvel para alugar e gostaria de ajuda para encontrar boas opções.",
  vender: "Quero vender meu imóvel e gostaria de uma avaliação e de uma estratégia de venda.",
  investir: "Quero conhecer oportunidades de investimento imobiliário.",
  visita: "Gostaria de agendar uma visita.",
  outro: "Gostaria de falar com um especialista.",
};

export function contactMessage(input: {
  name: string;
  interest: Interest;
  message?: string;
  property?: PropertyLike | null;
}): string {
  const lines = [`Olá! Meu nome é ${input.name}.`, interestIntro[input.interest]];
  if (input.property) {
    lines.push(
      "",
      `Imóvel de interesse:`,
      `• ${input.property.title} (${input.property.neighborhood}, ${input.property.city})`,
      `• ${priceText(input.property)}`,
      `• Código: ${input.property.code}`,
      `• ${propertyUrl(input.property.slug)}`,
    );
  }
  if (input.message) lines.push("", input.message);
  return lines.join("\n");
}
