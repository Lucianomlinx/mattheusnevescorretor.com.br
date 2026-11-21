import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Property } from "@/db/schema";
import { btn, Gold, SectionHeading } from "@/components/ui";
import { PropertyCard } from "@/components/PropertyCard";
import { Reveal } from "@/components/Reveal";

export function Featured({ properties }: { properties: Property[] }) {
  return (
    <section id="destaques" className="container-x py-24 sm:py-32">
      <Reveal>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Portfólio selecionado"
            title={
              <>
                Imóveis em <Gold>destaque</Gold>
              </>
            }
            subtitle="Oportunidades escolhidas a dedo, com localização, qualidade e potencial de valorização."
          />
          <Link href="/imoveis" className={`${btn("outline-dark")} self-start md:self-auto`}>
            Ver todos os imóveis
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Reveal>

      <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {properties.map((p, i) => (
          <Reveal key={p.id} delay={(i % 3) * 120} className="h-full">
            <PropertyCard property={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
