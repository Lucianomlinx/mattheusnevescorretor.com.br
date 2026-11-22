import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { site } from "@/config/site";
import { generalMessage, waLink } from "@/lib/whatsapp";
import { btn, Gold, PropertyImage, WhatsAppIcon } from "@/components/ui";
import { SearchForm } from "@/components/SearchForm";

export function Hero({ locations }: { locations: string[] }) {
  const [eyebrowA, eyebrowB] = site.headline.split(" · ");
  return (
    <>
      <section className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden bg-navy-950 text-white lg:min-h-[92vh] lg:flex-row lg:items-center lg:justify-start">
        <PropertyImage
          src="/fotos/regioes/fundo3.jpeg"
          alt="Vista da orla futurista"
          sizes="100vw"
          priority
          className="-z-20 scale-105 object-cover object-[60%_center]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/85 via-navy-950/35 to-navy-950/90" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/80 via-navy-950/20 to-transparent" />

        <div className="container-x relative flex min-h-[100svh] w-full flex-col justify-center pt-[4.75rem] pb-8 lg:grid lg:min-h-0 lg:grid-cols-12 lg:justify-center lg:pt-32 lg:pb-44">
          <div className="flex flex-col lg:col-span-7 lg:block">
            <div className="grid items-center lg:block">
              <div className="relative z-10 col-start-1 row-start-1 max-w-[60%] self-center pb-4 lg:max-w-none lg:pb-0">
                <p
                  className="mb-3 flex animate-fade-up items-center gap-3 text-[10px] leading-[1.25] font-semibold uppercase tracking-[0.12em] text-gold-300 lg:mb-6 lg:text-[11px] lg:leading-normal lg:tracking-[0.3em]"
                  style={{ animationDelay: "100ms" }}
                >
                  <span className="h-px w-8 shrink-0 bg-gold-400 lg:w-10" aria-hidden="true" />
                  <span>
                    {eyebrowB ? (
                      <>
                        {eyebrowA} ·<br className="lg:hidden" /> {eyebrowB}
                      </>
                    ) : (
                      site.headline
                    )}
                  </span>
                </p>
                <h1
                  className="animate-fade-up text-[clamp(1.6rem,7.6vw,2.05rem)] leading-[1.08] lg:max-w-3xl lg:text-[4.5rem] lg:leading-[1.04]"
                  style={{ animationDelay: "250ms" }}
                >
                  <span className="whitespace-nowrap lg:hidden">
                    Seu próximo<br />imóvel começa<br />com a <Gold>escolha<br />certa.</Gold>
                  </span>
                  <span className="hidden lg:inline">
                    Seu próximo imóvel começa com a <Gold>escolha certa.</Gold>
                  </span>
                </h1>
              </div>

              <div className="relative z-0 col-start-1 row-start-1 -mr-5 h-[clamp(285px,44svh,380px)] w-[58%] justify-self-end overflow-hidden sm:-mr-8 lg:absolute lg:top-[46%] lg:right-0 lg:mr-0 lg:h-[min(62vh,600px)] lg:w-auto lg:aspect-[9/16] lg:-translate-y-1/2 lg:overflow-visible">
                <div className="relative h-full w-full [mask-image:linear-gradient(to_bottom,#000_82%,transparent_100%)]">
                  <Image
                    src="/images/inicio.webp"
                    alt="Mattheus Neves, corretor de imóveis"
                    fill
                    sizes="(min-width: 1024px) 360px, 58vw"
                    preload
                    unoptimized
                    className="object-cover object-[50%_4%] lg:object-center"
                  />
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-3 lg:mt-0">
              <p
                className="animate-fade-up text-[15px] leading-snug text-white/90 lg:max-w-xl lg:mt-5 lg:text-xl lg:leading-relaxed"
                style={{ animationDelay: "400ms" }}
              >
                Encontre oportunidades selecionadas para morar, investir ou começar uma nova história.
              </p>
              <p
                className="mt-2.5 flex animate-fade-up flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] font-medium text-white/70 lg:mt-4 lg:gap-x-3 lg:text-sm"
                style={{ animationDelay: "480ms" }}
              >
                {site.neighborhoods.map((n, i) => (
                  <span key={n} className="flex items-center gap-3">
                    {i > 0 && <span className="h-1 w-1 rounded-full bg-gold-400" aria-hidden="true" />}
                    {n}
                  </span>
                ))}
              </p>
              <div
                className="mt-4 flex animate-fade-up flex-col gap-2.5 lg:mt-10 lg:flex-row lg:gap-4"
                style={{ animationDelay: "550ms" }}
              >
                <Link
                  href="/imoveis"
                  className={`${btn("gold", "lg")} max-lg:py-3.5 max-lg:[@media(max-height:700px)]:py-2.5`}
                >
                  Explorar imóveis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={waLink(generalMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${btn("outline-light", "lg")} max-lg:py-3.5 max-lg:[@media(max-height:700px)]:py-2.5`}
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  Falar com o especialista
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mt-6 pb-4 lg:-mt-32" aria-label="Buscar imóveis">
        <div className="container-x">
          <div className="animate-fade-up" style={{ animationDelay: "700ms" }}>
            <SearchForm locations={locations} variant="hero" />
          </div>
        </div>
      </section>
    </>
  );
}