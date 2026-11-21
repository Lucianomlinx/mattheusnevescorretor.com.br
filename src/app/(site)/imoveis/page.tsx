import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { site } from "@/config/site";
import { getCategory } from "@/lib/catalog";
import { getLocations, getProperties, type PropertyFilters } from "@/lib/properties";
import { generalMessage, waLink } from "@/lib/whatsapp";
import { btn, Gold, WhatsAppIcon } from "@/components/ui";
import { PropertyCard } from "@/components/PropertyCard";
import { SearchForm } from "@/components/SearchForm";
import { Reveal } from "@/components/Reveal";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const pick = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

function toFilters(sp: Record<string, string | string[] | undefined>): PropertyFilters {
  return {
    local: pick(sp.local),
    tipo: pick(sp.tipo),
    finalidade: pick(sp.finalidade),
    preco: pick(sp.preco),
    quartos: pick(sp.quartos),
    categoria: pick(sp.categoria),
    ordem: pick(sp.ordem),
  };
}

function heading(f: PropertyFilters) {
  const category = getCategory(f.categoria);
  if (category) return category.label;
  if (f.finalidade === "venda") return "Imóveis à venda";
  if (f.finalidade === "aluguel") return "Imóveis para alugar";
  return "Todos os imóveis";
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const f = toFilters(await searchParams);
  const title = `${heading(f)} no Recife e litoral sul de Pernambuco`;
  return {
    title,
    description: `${title}: apartamentos, casas, lançamentos, terrenos e oportunidades de investimento selecionados por ${site.name}. Agende sua visita pelo WhatsApp.`,
    alternates: { canonical: "/imoveis" },
  };
}

export default async function PropertiesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const filters = toFilters(sp);
  const [properties, locations] = await Promise.all([getProperties(filters), getLocations()]);

  const activeFilters = Object.entries(filters).filter(([k, v]) => v && k !== "ordem");
  const category = getCategory(filters.categoria);

  const searchSummary = activeFilters.map(([k, v]) => `${k}: ${v}`).join(", ");
  const noResultMessage = searchSummary
    ? `Olá! Não encontrei no site o imóvel que procuro (${searchSummary}). Podem me ajudar a encontrar opções?`
    : generalMessage;

  return (
    <>
      <section className="bg-navy-950 pt-44 pb-44 text-white">
        <div className="container-x">
          <p className="mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-300">
            <span className="h-px w-8 bg-gold-500" aria-hidden="true" />
            Portfólio
          </p>
          <h1 className="max-w-3xl text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">
            {category ? <Gold>{category.label}</Gold> : <>{heading(filters)}</>}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/70">
            {category
              ? category.description
              : "Use os filtros para encontrar oportunidades alinhadas ao seu perfil."}
          </p>
        </div>
      </section>

      <section className="relative z-10 -mt-28">
        <div className="container-x">
          <SearchForm key={JSON.stringify(filters)} locations={locations} variant="page" defaults={filters} />
        </div>
      </section>

      <section className="container-x py-16 sm:py-20" aria-live="polite">
        <p className="mb-8 text-sm font-medium text-navy-500">
          {properties.length === 0
            ? "Nenhum imóvel encontrado"
            : `${properties.length} ${properties.length === 1 ? "imóvel encontrado" : "imóveis encontrados"}`}
        </p>

        {properties.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 100} className="h-full">
                <PropertyCard property={p} priority={i < 3} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-2xl rounded-[2rem] border border-dashed border-gold-500/50 bg-white px-8 py-16 text-center">
            <SearchX className="mx-auto h-12 w-12 text-gold-500" />
            <h2 className="mt-6 text-2xl text-navy-900 sm:text-3xl">Não encontramos imóveis com esses filtros</h2>
            <p className="mx-auto mt-3 max-w-md leading-relaxed text-navy-600">
              Ajuste a busca ou conte ao corretor o que você procura: muitas oportunidades são
              apresentadas antes de chegarem ao site.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a href={waLink(noResultMessage)} target="_blank" rel="noopener noreferrer" className={btn("gold")}>
                <WhatsAppIcon className="h-4 w-4" />
                Pedir ajuda pelo WhatsApp
              </a>
              <Link href="/imoveis" className={btn("outline-dark")}>
                Limpar filtros
              </Link>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
