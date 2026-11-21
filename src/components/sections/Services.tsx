import { BadgeDollarSign, KeyRound, TrendingUp } from "lucide-react";
import { serviceMessages, waLink } from "@/lib/whatsapp";
import { btn, Gold, SectionHeading, WhatsAppIcon } from "@/components/ui";
import { Reveal } from "@/components/Reveal";

const services = [
  {
    icon: KeyRound,
    title: "Quero comprar",
    text: "Atendimento personalizado para encontrar imóveis alinhados ao perfil e ao orçamento do cliente.",
    message: serviceMessages.comprar,
  },
  {
    icon: BadgeDollarSign,
    title: "Quero vender",
    text: "Estratégias para valorizar o imóvel, ampliar sua visibilidade e atrair compradores qualificados.",
    message: serviceMessages.vender,
  },
  {
    icon: TrendingUp,
    title: "Quero investir",
    text: "Apresentação de oportunidades imobiliárias com análise de localização, perfil e potencial de investimento.",
    message: serviceMessages.investir,
  },
];

export function Services() {
  return (
    <section id="servicos" className="bg-white py-24 sm:py-32">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Como posso ajudar"
            title={
              <>
                Serviços imobiliários <Gold>sob medida</Gold>
              </>
            }
            subtitle="Seja para conquistar, vender ou investir, você conta com um acompanhamento próximo do início ao fim."
          />
        </Reveal>

        <div className="mt-14 grid gap-7 md:grid-cols-3">
          {services.map(({ icon: Icon, title, text, message }, i) => (
            <Reveal key={title} delay={i * 130} className="h-full">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-navy-900/8 bg-pearl p-9 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold-500/50 hover:shadow-[0_40px_70px_-35px_rgba(13,28,56,0.4)]">
                <span className="absolute top-6 right-8 font-serif text-6xl text-navy-900/[0.05] transition-colors group-hover:text-gold-500/20">
                  0{i + 1}
                </span>
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-navy-900 text-gold-300 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-7 text-2xl text-navy-900">{title}</h3>
                <p className="mt-3 flex-1 leading-relaxed text-navy-600">{text}</p>
                <a
                  href={waLink(message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${btn("navy")} mt-8 self-start`}
                >
                  <WhatsAppIcon className="h-4 w-4 text-gold-300" />
                  Iniciar atendimento
                </a>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
