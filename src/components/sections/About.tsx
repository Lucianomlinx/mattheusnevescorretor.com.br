import Image from "next/image";
import { BadgeCheck, MapPinned } from "lucide-react";
import { site } from "@/config/site";
import { serviceMessages, waLink } from "@/lib/whatsapp";
import { btn, Gold, InstagramIcon, SectionHeading, WhatsAppIcon } from "@/components/ui";
import { Reveal } from "@/components/Reveal";

export function About() {
  return (
    <section id="sobre" className="container-x py-24 sm:py-32">
      <div className="grid items-center gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
        <Reveal>
          <div className="relative mx-auto max-w-md lg:max-w-none">
            <div className="absolute -top-5 -left-5 hidden h-full w-full rounded-[2rem] border border-gold-500/50 sm:block" aria-hidden="true" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-navy-900 shadow-[0_40px_80px_-30px_rgba(13,28,56,0.6)]">
              <Image
                src={site.photo}
                alt={`${site.name}, corretor de imóveis de alto padrão no Recife`}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                unoptimized
                className="object-cover object-[50%_25%]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/90 via-navy-950/40 to-transparent p-7 pt-28 text-white">
                <p className="font-serif text-2xl">{site.name}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.24em] text-gold-300">{site.tagline}</p>
              </div>
            </div>
            <a
              href={`https://instagram.com/${site.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute -right-3 -bottom-6 hidden items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-xl ring-1 ring-navy-900/5 transition hover:-translate-y-0.5 sm:flex"
            >
              <InstagramIcon className="h-8 w-8 text-gold-600" />
              <div>
                <p className="flex items-center gap-1 text-sm font-bold text-navy-900">
                  @{site.instagram}
                  <BadgeCheck className="h-4 w-4 text-[#0095f6]" aria-label="Perfil verificado" />
                </p>
                <p className="text-xs text-navy-500">Perfil verificado</p>
              </div>
            </a>
          </div>
        </Reveal>

        <Reveal delay={150}>
          <SectionHeading
            eyebrow="Sobre o corretor"
            title={
              <>
                Mais do que imóveis. <Gold>Decisões que transformam vidas.</Gold>
              </>
            }
          />
          <div className="mt-7 space-y-5 text-[17px] leading-relaxed text-navy-600">
            <p className="text-lg font-semibold text-navy-900">
              Muito prazer, sou {site.name}!
            </p>
            <p>
              Sou corretor de imóveis há {site.experienceYears} anos, especializado no mercado de médio
              e alto padrão em Recife, Região Metropolitana e litoral sul de Pernambuco.
            </p>
            <p>
              Atuo com foco em uma consultoria imobiliária personalizada, oferecendo oportunidades
              alinhadas ao perfil e aos objetivos de cada cliente.
            </p>
            <p>
              Meu compromisso é proporcionar negociações seguras, transparentes e estratégicas, sempre
              buscando as melhores condições para compradores e vendedores.
            </p>
            <p>
              Mais do que negociar imóveis, meu propósito é construir relações de confiança e
              transformar decisões imobiliárias em boas experiências.
            </p>
          </div>

          <dl className="mt-9 grid gap-5 border-y border-navy-900/10 py-7 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600">Corretor</dt>
              <dd className="mt-1.5 font-serif text-xl text-navy-900">{site.name}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600">Experiência</dt>
              <dd className="mt-1.5 font-serif text-xl text-navy-900">{site.experienceYears} anos no mercado</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600">Registro profissional</dt>
              <dd className="mt-1.5 font-serif text-xl text-navy-900">{site.creciLabel}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600">
                <MapPinned className="h-3.5 w-3.5" /> Regiões de atuação
              </dt>
              <dd className="mt-1.5 text-navy-700">{site.neighborhoods.join(" · ")}</dd>
            </div>
          </dl>

          <div className="mt-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600">Especialidades</p>
            <ul className="mt-3 flex flex-wrap gap-2.5">
              {site.specialties.map((s) => (
                <li key={s} className="rounded-full border border-navy-900/12 bg-white px-4 py-2 text-[13px] font-semibold text-navy-700">
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
            <a href={waLink(serviceMessages.comprar)} target="_blank" rel="noopener noreferrer" className={btn("navy", "lg")}>
              <WhatsAppIcon className="h-5 w-5 text-gold-300" />
              Conversar com {site.firstName}
            </a>
            <a
              href={`https://instagram.com/${site.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              className={btn("outline-dark", "lg")}
            >
              <InstagramIcon className="h-5 w-5" />
              Acompanhar no Instagram
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
