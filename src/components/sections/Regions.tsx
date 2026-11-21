import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Gold, PropertyImage, SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/Reveal";

const regions = [
  {
    name: "Boa Viagem",
    city: "Recife",
    text: "A orla mais desejada do Recife: beira-mar, serviços e infraestrutura completa a poucos passos.",
    image: "/fotos/regioes/boa-viagem.jpeg",
  },
  {
    name: "Piedade",
    city: "Jaboatão dos Guararapes",
    text: "Vista mar, ótimo custo por metro quadrado e acesso rápido a Boa Viagem e ao aeroporto.",
    image: "/fotos/regioes/piedade.jpeg",
  },
  {
    name: "Candeias",
    city: "Jaboatão dos Guararapes",
    text: "Praia tranquila, condomínios completos e qualidade de vida para toda a família.",
    image: "/fotos/regioes/candeias.jpeg",
  },
  {
    name: "Paiva",
    city: "Cabo de Santo Agostinho",
    text: "Bairro planejado à beira-mar, natureza preservada e segurança em um dos endereços mais exclusivos do litoral.",
    image: "/fotos/regioes/paiva.jpeg",
  },
  {
    name: "Muro Alto",
    city: "Ipojuca",
    text: "Piscinas naturais, falésias e resorts à beira-mar: um dos metros quadrados mais valorizados do estado.",
    image: "/fotos/regioes/muro-alto.jpeg",
  },
  {
    name: "Carneiros",
    city: "Tamandaré",
    text: "Coqueirais, mar calmo e a capela histórica na areia — refúgio procurado para casas de alto padrão.",
    image: "/fotos/regioes/carneiros.jpeg",
  },
];

export function Regions({ counts }: { counts: Record<string, number> }) {
  return (
    <section id="regioes" className="bg-navy-950 py-24 text-white sm:py-32">
      <div className="container-x">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              tone="light"
              eyebrow="Regiões de atuação"
              title={
                <>
                  Do Recife a Carneiros, <Gold>endereços à beira-mar</Gold>
                </>
              }
              subtitle="Seis endereços na orla, do Recife ao litoral sul: conhecimento de cada rua, edifício e condomínio para indicar onde o seu investimento faz mais sentido."
            />
          </div>
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {regions.map((r, i) => {
            const n = counts[r.name] ?? 0;
            return (
              <Reveal key={r.name} delay={i * 110}>
                <Link
                  href={`/imoveis?local=${encodeURIComponent(r.name)}`}
                  className="group relative isolate flex h-[360px] overflow-hidden rounded-3xl ring-1 ring-white/10 sm:h-[400px]"
                >
                  <PropertyImage
                    src={r.image}
                    alt={`${r.name}, ${r.city}`}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="-z-10 object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/40 to-transparent" />
                  <div className="mt-auto p-7">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300">
                      <MapPin className="h-3.5 w-3.5" /> {r.city}
                    </p>
                    <h3 className="mt-2 text-[1.75rem] leading-tight">{r.name}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-white/70">{r.text}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white transition-colors group-hover:text-gold-300">
                      {n > 0 ? `Ver ${n} ${n === 1 ? "imóvel" : "imóveis"}` : "Consultar oportunidades"}
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
