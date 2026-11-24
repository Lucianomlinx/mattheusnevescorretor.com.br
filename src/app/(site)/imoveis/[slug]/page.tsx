import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bath, BedDouble, Car, Check, ChevronRight, Maximize2, MapPin, Ruler, Share2, ShowerHead } from "lucide-react";
import { creciSuffix, site } from "@/config/site";
import { formatBRL, parseMapLocation } from "@/lib/format";
import { purposeBadge, typeLabel } from "@/lib/catalog";
import { getPropertyBySlug, getSimilarProperties } from "@/lib/properties";
import { propertyMessage, propertyUrl, waLink } from "@/lib/whatsapp";
import { btn, Gold, SectionHeading, WhatsAppIcon } from "@/components/ui";
import { PropertyGallery, PropertyVideo } from "@/components/PropertyGallery";
import { ScheduleVisit } from "@/components/ScheduleVisit";
import { ContactForm } from "@/components/ContactForm";
import { PropertyCard } from "@/components/PropertyCard";
import { Reveal } from "@/components/Reveal";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPropertyBySlug(slug);
  if (!p) return { title: "Imóvel não encontrado" };
  const title = `${p.title} em ${p.neighborhood}, ${p.city}`;
  const summary = p.summary.trim().replace(/\s+/g, " ").slice(0, 120);
  const description = [
    summary,
    p.bedrooms > 0 ? `${p.bedrooms} ${p.bedrooms === 1 ? "quarto" : "quartos"}` : null,
    `${p.area} m²`,
    `${p.neighborhood}, ${p.city}`,
    `${p.priceFrom ? "A partir de " : ""}${formatBRL(p.price)}${p.purpose === "aluguel" ? "/mês" : ""}`,
  ]
    .filter(Boolean)
    .join(" · ")
    .slice(0, 240);
  const sourceImage = new URL(p.images.find(Boolean) || "/og/mattheus-neves-og.jpg", site.url);
  if (sourceImage.protocol === "http:") sourceImage.protocol = "https:";
  if (sourceImage.protocol !== "https:") {
    throw new Error(`URL de imagem OpenGraph deve usar HTTPS: ${sourceImage.href}`);
  }
  const image = new URL("/og/mattheus-neves-og.jpg", site.url);
  if (sourceImage.hostname === "midia.mattheusnevescorretor.com.br") {
    image.pathname = "/api/og-image";
    image.searchParams.set("url", sourceImage.href);
  }
  const imageMetadata = {
    url: image.href,
    width: 1200,
    height: 630,
    alt: p.title,
    type: "image/jpeg",
  };
  return {
    title,
    description,
    alternates: { canonical: `/imoveis/${p.slug}` },
    // Imóveis demonstrativos não devem ser indexados como anúncios reais.
    robots: p.isDemo ? { index: false, follow: true } : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "pt_BR",
      siteName: site.name,
      url: propertyUrl(p.slug),
      images: [imageMetadata],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.href],
    },
  };
}

export default async function PropertyPage({ params }: { params: Params }) {
  const { slug } = await params;
  const p = await getPropertyBySlug(slug);
  if (!p) notFound();

  const similar = await getSimilarProperties(p, 3);

  const isLand = p.type === "terreno";
  const stats = [
    { id: "area", icon: Maximize2, value: `${p.area} m²`, label: isLand ? "Área do terreno" : "Área privativa" },
    // Em terrenos, a área principal já é a do terreno: só mostra a segunda se for diferente.
    p.landArea && !(isLand && p.landArea === p.area)
      ? { id: "landArea", icon: Ruler, value: `${p.landArea} m²`, label: isLand ? "Área total do lote" : "Área do terreno" }
      : null,
    p.bedrooms > 0 ? { id: "bedrooms", icon: BedDouble, value: String(p.bedrooms), label: p.bedrooms === 1 ? "Quarto" : "Quartos" } : null,
    p.suites > 0 ? { id: "suites", icon: ShowerHead, value: String(p.suites), label: p.suites === 1 ? "Suíte" : "Suítes" } : null,
    p.bathrooms > 0 ? { id: "bathrooms", icon: Bath, value: String(p.bathrooms), label: p.bathrooms === 1 ? "Banheiro" : "Banheiros" } : null,
    p.parking > 0 ? { id: "parking", icon: Car, value: String(p.parking), label: p.parking === 1 ? "Vaga" : "Vagas" } : null,
  ].filter(Boolean) as { id: string; icon: typeof Car; value: string; label: string }[];

  const paragraphs = p.description
    .replace(/\r\n?/g, "\n")
    .split(/\n[^\S\n]*\n+/)
    .map((t) => t.trim())
    .filter(Boolean);
  const exactLocation = parseMapLocation(p.exactAddress);
  const areaLabel = `${p.neighborhood}, ${p.city} - ${p.state}`;
  const mapQuery = encodeURIComponent(exactLocation ? exactLocation.query : `${areaLabel}, Brasil`);
  const mapZoom = exactLocation ? 17 : 14;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.title,
    description: p.summary,
    url: propertyUrl(p.slug),
    image: p.images.map((src) => (src.startsWith("/") ? `${site.url}${src}` : src)),
    datePosted: p.createdAt.toISOString(),
    offers: {
      "@type": "Offer",
      price: p.price,
      priceCurrency: "BRL",
    },
    contentLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: p.city,
        addressRegion: p.state,
        addressCountry: "BR",
      },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="bg-pearl pt-16 pb-2 sm:pt-20">
        <div className="container-x">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <nav aria-label="Você está em" className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-navy-400">
              <Link href="/" className="transition-colors hover:text-navy-900">Início</Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" />
              <Link href="/imoveis" className="transition-colors hover:text-navy-900">Imóveis</Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" />
              <span className="max-w-[45vw] truncate text-navy-600 sm:max-w-[55vw] lg:max-w-[50vw]">{p.title}</span>
            </nav>
            <div className="flex shrink-0 items-center gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${p.title} · ${propertyUrl(p.slug)}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-navy-900/15 px-3 text-xs font-semibold text-navy-700 transition hover:border-navy-900/35 hover:bg-white"
              >
                <Share2 className="h-3.5 w-3.5" />
                Compartilhar
              </a>
              <a
                href={waLink(propertyMessage(p))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-navy-900 px-3 text-xs font-semibold text-white transition hover:bg-navy-800"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 text-gold-300" />
                Contato rápido
              </a>
            </div>
          </div>

          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${p.purpose === "aluguel" ? "bg-gold-500 text-navy-950" : "bg-navy-900 text-white"}`}>
                  {purposeBadge(p.purpose)}
                </span>
                <span className="rounded-full border border-navy-900/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-navy-600">
                  {typeLabel(p.type)}
                </span>
                {p.tags.includes("lancamento") && (
                  <span className="rounded-full border border-gold-500/50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-700">
                    Lançamento
                  </span>
                )}
                {p.cardBadge && (
                  <span className="rounded-full border border-gold-500/50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-700">
                    {p.cardBadge}
                  </span>
                )}
                {p.isDemo && (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-800 ring-1 ring-amber-200">
                    Exemplo
                  </span>
                )}
                <span className="text-xs text-navy-400">Cód. {p.code}</span>
              </div>
            <h1 className="text-[1.65rem] leading-tight text-navy-900 sm:text-3xl lg:text-3xl">{p.title}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-navy-500">
              <MapPin className="h-4 w-4 shrink-0 text-gold-600" />
              {p.neighborhood}, {p.city} - {p.state}
            </p>
          </div>
        </div>
      </section>

      <div className="container-x">
        <PropertyGallery images={p.images} title={p.title} />
      </div>

      <div className="container-x grid items-start gap-8 py-6 lg:grid-cols-[minmax(0,1.85fr)_minmax(320px,1fr)] lg:gap-12 lg:py-6">
        <aside className="lg:col-start-2 lg:row-start-1">
          <div className="lg:sticky lg:top-24">
            <div className="rounded-3xl bg-white p-6 shadow-[0_30px_70px_-42px_rgba(13,28,56,0.45)] ring-1 ring-navy-900/8 sm:p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600">
                {p.purpose === "aluguel" ? "Valor do aluguel" : p.priceFrom ? "A partir de" : "Valor de venda"}
              </p>
              <p className="mt-1 font-serif text-4xl text-navy-900">
                {formatBRL(p.price)}
                {p.purpose === "aluguel" && <span className="ml-1 font-sans text-base text-navy-400">/mês</span>}
              </p>
              {p.cardSubtitle && <p className="mt-1 text-sm font-medium text-gold-700">{p.cardSubtitle}</p>}
              <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-navy-900/8 pt-4">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wide text-navy-400">
                    {p.type === "terreno" ? "Terreno" : "Área"}
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-navy-900">{p.area} m²</dd>
                </div>
                {p.bedrooms > 0 && (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-navy-400">Quartos</dt>
                    <dd className="mt-1 text-sm font-bold text-navy-900">
                      {p.bedrooms}{p.suites > 0 ? ` · ${p.suites} suítes` : ""}
                    </dd>
                  </div>
                )}
                {p.parking > 0 && (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-navy-400">Vagas</dt>
                    <dd className="mt-1 text-sm font-bold text-navy-900">{p.parking}</dd>
                  </div>
                )}
              </dl>
              {(p.condoFee || p.iptu) && (
                <dl className="mt-4 space-y-2 border-t border-navy-900/8 pt-4 text-sm">
                  {p.condoFee ? (
                    <div className="flex justify-between">
                      <dt className="text-navy-500">Condomínio</dt>
                      <dd className="font-semibold text-navy-900">{formatBRL(p.condoFee)}/mês</dd>
                    </div>
                  ) : null}
                  {p.iptu ? (
                    <div className="flex justify-between">
                      <dt className="text-navy-500">IPTU</dt>
                      <dd className="font-semibold text-navy-900">{formatBRL(p.iptu)}/mês</dd>
                    </div>
                  ) : null}
                </dl>
              )}
              <div className="mt-6 border-t border-navy-900/8 pt-6">
                <ScheduleVisit property={p} />
              </div>
              <a
                href={waLink(propertyMessage(p))}
                target="_blank"
                rel="noopener noreferrer"
                className={`${btn("outline-dark")} mt-3 w-full`}
              >
                Tenho interesse neste imóvel
              </a>
              <p className="mt-4 text-center text-xs text-navy-400">Atendimento direto com {site.name}{creciSuffix(" · ")}</p>
            </div>

          </div>
        </aside>

        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <Reveal>
            <h2 className="text-2xl text-navy-900 sm:text-3xl">Visão geral</h2>
            <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {stats.map(({ id, icon: Icon, value, label }) => (
                <li key={id} className="flex items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-navy-900/6">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy-900 text-gold-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-serif text-2xl leading-none text-navy-900">{value}</span>
                    <span className="mt-1 block text-xs font-medium text-navy-500">{label}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="mt-14">
            <SectionHeading
              eyebrow="Sobre este imóvel"
              title={<><Gold>Conheça</Gold> cada detalhe</>}
            />
            <div className="mt-7 max-w-3xl space-y-5 text-[17px] leading-relaxed text-navy-600">
              {paragraphs.map((t, i) => (
                <p key={i} className="whitespace-pre-line [overflow-wrap:anywhere]">{t}</p>
              ))}
            </div>
          </Reveal>

          {p.features.length > 0 && (
            <Reveal className="mt-14">
              <h2 className="text-2xl text-navy-900 sm:text-3xl">Diferenciais</h2>
              <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-navy-700">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold-500/15 text-gold-600">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          {p.customTags.length > 0 && (
            <Reveal className="mt-10">
              <h2 className="text-xl text-navy-900">Tags do imóvel</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {p.customTags.map((tag) => (
                  <span key={tag} className="rounded-full bg-gold-500/10 px-4 py-2 text-sm font-semibold text-gold-700">
                    {tag}
                  </span>
                ))}
              </div>
            </Reveal>
          )}

          {p.highlights.length > 0 && (
            <Reveal className="mt-14">
              <h2 className="text-2xl text-navy-900 sm:text-3xl">Destaques personalizados</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {p.highlights.map((item, index) => (
                  <article key={`${item.title}-${index}`} className="rounded-2xl bg-white p-5 ring-1 ring-navy-900/8">
                    {item.title && <h3 className="font-serif text-xl text-navy-900">{item.title}</h3>}
                    {item.description && <p className="mt-2 text-sm leading-relaxed text-navy-600">{item.description}</p>}
                  </article>
                ))}
              </div>
            </Reveal>
          )}

          {p.videoUrl && (
            <Reveal className="mt-14">
              <h2 className="text-2xl text-navy-900 sm:text-3xl">Vídeo do imóvel</h2>
              <div className="mt-5">
                <PropertyVideo videoUrl={p.videoUrl} title={p.title} />
              </div>
            </Reveal>
          )}

          <Reveal className="mt-14">
            <h2 className="text-2xl text-navy-900 sm:text-3xl">Localização</h2>
            <p className="mt-3 text-navy-600">
              {exactLocation
                ? `${exactLocation.label ?? areaLabel}${exactLocation.label ? "" : "."}`
                : `${areaLabel}. O endereço completo é informado no agendamento da visita.`}
            </p>
            <div className="mt-6 overflow-hidden rounded-3xl ring-1 ring-navy-900/8">
              <iframe
                title={`Mapa de ${p.neighborhood}, ${p.city}`}
                src={`https://maps.google.com/maps?q=${mapQuery}&z=${mapZoom}&output=embed`}
                className="h-[320px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </Reveal>

          <Reveal className="mt-14">
            <div className="rounded-[2rem] bg-navy-950 p-7 text-white sm:p-10">
              <h2 className="text-2xl sm:text-3xl">
                Quer saber mais sobre este <Gold>imóvel?</Gold>
              </h2>
              <p className="mt-2 mb-7 text-sm text-white/60">
                Deixe seus dados e continue a conversa pelo WhatsApp com todas as informações do imóvel.
              </p>
              <ContactForm
                tone="dark"
                propertyCode={p.code}
                defaultInterest={p.purpose === "aluguel" ? "alugar" : "comprar"}
                source={`imovel:${p.code}`}
              />
            </div>
          </Reveal>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="bg-mist py-20 sm:py-24">
          <div className="container-x">
            <Reveal>
              <SectionHeading eyebrow="Continue explorando" title={<>Imóveis <Gold>semelhantes</Gold></>} />
            </Reveal>
            <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((s, i) => (
                <Reveal key={s.id} delay={i * 110} className="h-full">
                  <PropertyCard property={s} />
                </Reveal>
              ))}
            </div>
            <div className="mt-12 text-center">
              <a
                href={waLink(propertyMessage(p, "interesse", "Poderia me apresentar outras opções semelhantes?"))}
                target="_blank"
                rel="noopener noreferrer"
                className={btn("navy", "lg")}
              >
                <WhatsAppIcon className="h-5 w-5 text-gold-300" />
                Receber outras opções pelo WhatsApp
              </a>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
