import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/lib/catalog";
import { Gold, PropertyImage, SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/Reveal";

export function Categories({ counts }: { counts: Record<string, number> }) {
  return (
    <section id="categorias" className="border-t border-navy-900/10 bg-mist py-24 sm:py-32">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Navegue por categoria"
            title={
              <>
                Encontre o imóvel <Gold>ideal</Gold>
              </>
            }
            subtitle="Do apartamento prático à residência exclusiva: escolha por onde começar."
          />
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-12">
          {categories.map((c, i) => {
            const big = i < 2;
            const n = counts[c.slug] ?? 0;
            return (
              <Reveal key={c.slug} delay={(i % 4) * 100} className={big ? "lg:col-span-6" : "lg:col-span-3"}>
                <Link
                  href={`/imoveis?categoria=${c.slug}`}
                  className={`group relative isolate flex overflow-hidden rounded-3xl bg-navy-900 ${
                    big ? "h-[340px] sm:h-[380px]" : "h-[300px] sm:h-[320px]"
                  }`}
                >
                  <PropertyImage
                    src={c.image}
                    alt={c.label}
                    sizes={big ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"}
                    className="-z-10 object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950/90 via-navy-950/30 to-navy-950/10 transition-opacity duration-500 group-hover:from-navy-950/95" />
                  <div className="mt-auto w-full p-6 text-white sm:p-7">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-300">
                      {n} {n === 1 ? "imóvel" : "imóveis"}
                    </p>
                    <div className="mt-2 flex items-end justify-between gap-4">
                      <div>
                        <h3 className={`leading-tight ${big ? "text-3xl" : "text-2xl lg:text-[1.35rem] xl:text-2xl"}`}>{c.label}</h3>
                        <p className="mt-2 max-h-0 max-w-xs overflow-hidden text-sm leading-relaxed text-white/75 opacity-0 transition-all duration-500 group-hover:max-h-20 group-hover:opacity-100 max-lg:max-h-20 max-lg:opacity-100">
                          {c.description}
                        </p>
                      </div>
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/40 transition-all duration-300 group-hover:border-gold-400 group-hover:bg-gold-500 group-hover:text-navy-950">
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>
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
