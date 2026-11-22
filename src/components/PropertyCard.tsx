import Link from "next/link";
import { ArrowRight, Bath, BedDouble, Car, Maximize2, MapPin } from "lucide-react";
import type { Property } from "@/db/schema";
import { formatBRL } from "@/lib/format";
import { purposeBadge, typeLabel } from "@/lib/catalog";
import { propertyMessage, waLink } from "@/lib/whatsapp";
import { btn, PropertyImage, WhatsAppIcon } from "@/components/ui";

export function PropertyCard({ property: p, priority = false }: { property: Property; priority?: boolean }) {
  const stats = [
    { icon: Maximize2, label: `${p.area} m²` },
    p.bedrooms > 0 && { icon: BedDouble, label: `${p.bedrooms} ${p.bedrooms === 1 ? "quarto" : "quartos"}` },
    p.suites > 0 && { icon: Bath, label: `${p.suites} ${p.suites === 1 ? "suíte" : "suítes"}` },
    p.parking > 0 && { icon: Car, label: `${p.parking} ${p.parking === 1 ? "vaga" : "vagas"}` },
  ].filter(Boolean) as { icon: typeof Car; label: string }[];

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_2px_4px_rgba(13,28,56,0.04),0_24px_50px_-28px_rgba(13,28,56,0.35)] ring-1 ring-navy-900/5 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_2px_4px_rgba(13,28,56,0.04),0_40px_70px_-30px_rgba(13,28,56,0.45)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-navy-100">
        {p.images[0] && (
          <PropertyImage
            src={p.images[0]}
            alt={`${p.title} em ${p.neighborhood}, ${p.city}`}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            priority={priority}
            className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/55 via-transparent to-navy-950/10" />
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          <span
            className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] ${
              p.purpose === "aluguel" ? "bg-gold-500 text-navy-950" : "bg-navy-900 text-white"
            }`}
          >
            {purposeBadge(p.purpose)}
          </span>
          {p.tags.includes("lancamento") && (
            <span className="rounded-full bg-white/90 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-navy-900">
              Lançamento
            </span>
          )}
          {p.cardBadge && (
            <span className="rounded-full bg-gold-500 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-navy-950">
              {p.cardBadge}
            </span>
          )}
        </div>
        {p.isDemo && (
          <span className="absolute right-4 bottom-4 rounded-full bg-black/45 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/85 backdrop-blur-md">
            Exemplo
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-600">
          {typeLabel(p.type)} · {p.code}
        </p>
        <h3 className="mt-2 text-[1.35rem] leading-snug text-navy-900">
          <Link href={`/imoveis/${p.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {p.title}
          </Link>
        </h3>
        {p.cardSubtitle && (
          <p className="mt-1.5 text-sm font-medium text-gold-600">{p.cardSubtitle}</p>
        )}
        <p className="mt-2 flex items-center gap-1.5 text-sm text-navy-500">
          <MapPin className="h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
          {p.neighborhood}, {p.city} - {p.state}
        </p>
        {(p.cardSummary || p.summary) && (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-navy-600">
            {p.cardSummary || p.summary}
          </p>
        )}

        <div className="mt-5">
          {p.priceFrom && (
            <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-navy-400">
              A partir de
            </span>
          )}
          <p className="font-serif text-[1.75rem] leading-none text-navy-900">
            {formatBRL(p.price)}
            {p.purpose === "aluguel" && <span className="ml-1 font-sans text-sm font-medium text-navy-400">/mês</span>}
          </p>
        </div>

        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-navy-900/8 pt-5 text-[13px] font-medium text-navy-600">
          {stats.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2">
              <Icon className="h-4 w-4 text-gold-600" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <a
            href={waLink(propertyMessage(p))}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btn("navy")} relative z-10 !px-5 !py-2.5`}
          >
            <WhatsAppIcon className="h-4 w-4 text-gold-300" />
            Tenho interesse
          </a>
          <span className="flex items-center gap-1.5 text-[13px] font-semibold text-navy-700 transition-all group-hover:gap-2.5 group-hover:text-gold-600">
            Detalhes <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </article>
  );
}
