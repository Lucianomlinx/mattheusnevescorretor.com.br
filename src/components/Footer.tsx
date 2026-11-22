import Link from "next/link";
import { AtSign, LayoutGrid, Link2, Mail, MapPin } from "lucide-react";
import { navLinks, site } from "@/config/site";
import { formatPhone } from "@/lib/format";
import { generalMessage, waLink } from "@/lib/whatsapp";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui";
import { Logo } from "@/components/Logo";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-navy-950 text-white/70">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr]">
        <div>
          <div className="text-white">
            <Logo />
          </div>
          <p className="mt-6 max-w-sm text-sm leading-relaxed">
            Corretor de imóveis há {site.experienceYears} anos, especializado em médio e alto padrão. Oportunidades reais e
            exclusivas, com atendimento personalizado em cada etapa.
          </p>
          <p className="mt-5 inline-block rounded-full border border-gold-500/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
            {site.creciLabel}
          </p>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-gold-300">
            Navegação
          </h3>
          <ul className="mt-5 space-y-3 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/privacidade" className="transition-colors hover:text-white">
                Política de privacidade
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-gold-300">
            Atendimento
          </h3>
          <ul className="mt-5 space-y-4 text-sm">
            <li>
              <a
                href={waLink(generalMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 transition-colors hover:text-white"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0 text-gold-400" />
                {formatPhone(site.whatsapp)}
              </a>
            </li>
            <li>
              <a
                href={`https://instagram.com/${site.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 transition-colors hover:text-white"
              >
                <InstagramIcon className="h-4 w-4 shrink-0 text-gold-400" />@{site.instagram}
              </a>
            </li>
            {site.email && (
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="flex items-center gap-3 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-gold-400" />
                  {site.email}
                </a>
              </li>
            )}
            <li>
              <a
                href={`https://www.threads.net/@${site.threads}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 transition-colors hover:text-white"
              >
                <AtSign className="h-4 w-4 shrink-0 text-gold-400" />
                Threads
              </a>
            </li>
            <li>
              <a
                href={site.whatsappCatalog}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 transition-colors hover:text-white"
              >
                <LayoutGrid className="h-4 w-4 shrink-0 text-gold-400" />
                Catálogo de imóveis no WhatsApp
              </a>
            </li>
            <li>
              <a
                href={site.linktree}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 transition-colors hover:text-white"
              >
                <Link2 className="h-4 w-4 shrink-0 text-gold-400" />
                linktr.ee/mattheusneves
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              {site.neighborhoods.join(" · ")} — {site.city}/{site.state}
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-gold-300">
            Informações legais
          </h3>
          <p className="mt-5 text-xs leading-relaxed">
            Corretor de imóveis inscrito no CRECI-PE 17458. Valores, metragens e condições comerciais
            podem sofrer alterações sem aviso prévio e dependem de confirmação de disponibilidade.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 pb-8 pt-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:pb-6">
          <p>
            © {year} {site.name} — {site.creciLabel}. Todos os direitos reservados.
          </p>
          <p>
            Desenvolvido por <span className="font-medium text-white/75">TL &amp; Mlinx</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
