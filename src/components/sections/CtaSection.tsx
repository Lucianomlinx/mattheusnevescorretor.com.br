import { LayoutGrid, Mail, MapPin } from "lucide-react";
import { site } from "@/config/site";
import { formatPhone } from "@/lib/format";
import { generalMessage, waLink } from "@/lib/whatsapp";
import { btn, Gold, PropertyImage, WhatsAppIcon } from "@/components/ui";
import { ContactForm } from "@/components/ContactForm";
import { Reveal } from "@/components/Reveal";

export function CtaSection({ source = "home" }: { source?: string }) {
  return (
    <section id="contato" className="relative isolate overflow-hidden bg-navy-950 py-24 text-white sm:py-32">
      <PropertyImage
        src="/fotos/regioes/piedade.jpeg"
        alt=""
        sizes="100vw"
        className="-z-20 object-cover opacity-40"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-950/60" />

      <div className="container-x grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <Reveal>
          <p className="mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-300">
            <span className="h-px w-8 bg-gold-500" aria-hidden="true" />
            Atendimento personalizado
          </p>
          <h2 className="text-4xl leading-[1.08] sm:text-5xl lg:text-[3.4rem]">
            Encontrou um imóvel interessante? <Gold>Vamos conversar.</Gold>
          </h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/75">
            Receba um atendimento personalizado e descubra as melhores oportunidades para você.
          </p>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <a href={waLink(generalMessage)} target="_blank" rel="noopener noreferrer" className={btn("whatsapp", "lg")}>
              <WhatsAppIcon className="h-5 w-5" />
              Chamar no WhatsApp
            </a>
          </div>

          <ul className="mt-12 space-y-4 text-white/75">
            <li className="flex items-center gap-4">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-gold-300">
                <WhatsAppIcon className="h-4 w-4" />
              </span>
              {formatPhone(site.whatsapp)}
            </li>
            {site.email && (
              <li className="flex items-center gap-4">
                <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-gold-300">
                  <Mail className="h-4 w-4" />
                </span>
                <a href={`mailto:${site.email}`} className="hover:text-white">
                  {site.email}
                </a>
              </li>
            )}
            <li className="flex items-center gap-4">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-gold-300">
                <LayoutGrid className="h-4 w-4" />
              </span>
              <a href={site.whatsappCatalog} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Ver catálogo de imóveis no WhatsApp
              </a>
            </li>
            <li className="flex items-center gap-4">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-gold-300">
                <MapPin className="h-4 w-4" />
              </span>
              {site.neighborhoods.join(" · ")}
            </li>
          </ul>
        </Reveal>

        <Reveal delay={150}>
          <div className="rounded-[2rem] bg-navy-900/70 p-7 shadow-[0_50px_100px_-40px_rgba(0,0,0,0.8)] ring-1 ring-white/10 backdrop-blur-xl sm:p-10">
            <h3 className="text-2xl sm:text-3xl">Contato rápido</h3>
            <p className="mt-2 mb-7 text-sm text-white/60">
              Preencha em segundos e continue a conversa pelo WhatsApp.
            </p>
            <ContactForm tone="dark" source={source} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
