import type { Testimonial } from "@/db/schema";

/**
 * DEPOIMENTOS DE DEMONSTRAÇÃO — textos fictícios que ilustram a seção na home.
 * Servem de fallback quando o banco está inacessível e de carga inicial do banco.
 * Substitua pelos depoimentos reais (e autorizados) no painel /admin.
 */
export type DemoTestimonial = Omit<Testimonial, "id" | "createdAt">;

export const demoTestimonials: DemoTestimonial[] = [
  {
    name: "Marcos e Aline Tavares",
    role: "Compradores em Boa Viagem",
    quote:
      "Procurávamos um apartamento perto da orla havia meses. Em duas semanas, o Mattheus apresentou opções que realmente faziam sentido para a nossa família e conduziu toda a negociação com muita transparência.",
    rating: 5,
    active: true,
  },
  {
    name: "Helena Albuquerque",
    role: "Proprietária em Candeias",
    quote:
      "Vendi meu imóvel em Candeias dentro do prazo que eu precisava e pelo valor que esperava. Fotos profissionais, divulgação bem feita e retorno rápido em cada etapa, até a assinatura.",
    rating: 5,
    active: true,
  },
  {
    name: "Rodrigo Cavalcanti",
    role: "Investidor em Paiva",
    quote:
      "Atendimento muito consultivo. Ele analisou rentabilidade, localização e documentação antes de me indicar o investimento, e o acompanhamento depois da compra fez toda a diferença.",
    rating: 5,
    active: true,
  },
  {
    name: "Beatriz e Caio Menezes",
    role: "Compradores em Carneiros",
    quote:
      "Realizamos o sonho da casa de praia em Carneiros. Ele cuidou de cada detalhe, da visita à escritura, e deixou o processo leve e seguro. Recomendamos de olhos fechados.",
    rating: 5,
    active: true,
  },
];
