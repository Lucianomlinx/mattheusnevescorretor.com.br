import { Landmark, Route, ShieldCheck, Target, UserRoundCheck } from "lucide-react";
import { Gold, SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/Reveal";

const items = [
  { icon: UserRoundCheck, title: "Atendimento exclusivo e personalizado", text: "Cada cliente é único. Seu perfil guia toda a busca." },
  { icon: Target, title: "Seleção estratégica de imóveis", text: "Menos opções, mais acertos: só o que faz sentido para você." },
  { icon: ShieldCheck, title: "Transparência durante a negociação", text: "Informação clara e honesta, sem letras miúdas." },
  { icon: Landmark, title: "Conhecimento do mercado imobiliário", text: "Leitura de região, preço e potencial para decidir com segurança." },
  { icon: Route, title: "Acompanhamento em cada etapa da jornada", text: "Da primeira conversa à entrega das chaves, ao seu lado." },
];

export function Differentials() {
  return (
    <section className="relative overflow-hidden bg-navy-950 py-24 text-white sm:py-32">
      <div className="pointer-events-none absolute -top-40 -right-40 h-[480px] w-[480px] rounded-full bg-gold-500/10 blur-3xl" aria-hidden="true" />
      <div className="container-x relative">
        <Reveal>
          <SectionHeading
            tone="light"
            eyebrow="Por que escolher"
            title={
              <>
                Um atendimento que faz <Gold>toda a diferença</Gold>
              </>
            }
          />
        </Reveal>

        <div className="mt-16 grid gap-px overflow-hidden rounded-3xl bg-white/10 sm:grid-cols-2 lg:grid-cols-5">
          {items.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 90} className="bg-navy-950">
              <div className="group h-full p-8 transition-colors duration-500 hover:bg-navy-900">
                <span className="grid h-14 w-14 place-items-center rounded-full border border-gold-500/40 text-gold-300 transition-all duration-500 group-hover:border-gold-400 group-hover:bg-gold-500 group-hover:text-navy-950">
                  <Icon className="h-6 w-6" strokeWidth={1.5} />
                </span>
                <h3 className="mt-6 font-sans text-[17px] leading-snug font-semibold">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
