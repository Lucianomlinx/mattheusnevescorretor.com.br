"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { navLinks, site } from "@/config/site";
import { Logo } from "@/components/Logo";
import { btn, InstagramIcon, WhatsAppIcon } from "@/components/ui";
import { generalMessage, waLink } from "@/lib/whatsapp";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const solid = (scrolled || pathname.startsWith("/imoveis/")) && !open;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`relative z-10 transition-all duration-300 ${
          solid
            ? "bg-white/92 text-navy-900 shadow-[0_1px_0_rgba(13,28,56,0.06),0_12px_30px_-18px_rgba(13,28,56,0.25)] backdrop-blur-xl"
            : open
              ? "bg-navy-950 text-white"
              : "text-white"
        }`}
      >
        <div className="container-x flex h-[76px] items-center justify-between gap-6">
          <Link href="/" aria-label={`${site.name} — página inicial`} onClick={() => setOpen(false)}>
            <Logo light={!solid} />
          </Link>

          <nav className="hidden items-center gap-9 lg:flex" aria-label="Navegação principal">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`group relative text-[13px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  solid ? "text-navy-700 hover:text-navy-900" : "text-white/85 hover:text-white"
                }`}
              >
                {l.label}
                <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-gold-500 transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={`https://instagram.com/${site.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Perfil no Instagram: @${site.instagram}`}
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-all duration-300 max-md:hidden ${
                solid
                  ? "border-navy-900/20 text-navy-700 hover:border-gold-500 hover:text-gold-600"
                  : "border-white/35 text-white/85 hover:border-gold-400 hover:text-gold-300"
              }`}
            >
              <InstagramIcon className="h-[17px] w-[17px]" />
            </a>
            <a
              href={waLink(generalMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${btn("gold")} max-md:hidden`}
            >
              <WhatsAppIcon className="h-4 w-4" />
              Falar no WhatsApp
            </a>
            <button
              type="button"
              className="grid h-16 w-16 place-items-center rounded-full border border-current/25 lg:hidden"
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Menu mobile */}
      <div
        className={`fixed inset-0 z-0 flex flex-col bg-navy-950 px-6 pt-32 pb-10 text-white transition-all duration-500 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
        aria-hidden={!open}
      >
        <nav className="flex flex-col" aria-label="Navegação móvel">
          {navLinks.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="border-b border-white/10 py-4 font-serif text-3xl transition-all"
              style={{
                transitionDelay: open ? `${80 + i * 50}ms` : "0ms",
                transform: open ? "none" : "translateY(12px)",
              }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex w-full items-center gap-3">
          <a
            href={waLink(generalMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btn("gold", "lg")} flex-1`}
            onClick={() => setOpen(false)}
          >
            <WhatsAppIcon className="h-5 w-5" />
            Falar no WhatsApp
          </a>
          <a
            href={`https://instagram.com/${site.instagram}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Perfil no Instagram: @${site.instagram}`}
            className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-white/30 text-white transition-colors duration-300 hover:border-gold-400 hover:text-gold-300"
            onClick={() => setOpen(false)}
          >
            <InstagramIcon className="h-6 w-6" />
          </a>
        </div>
      </div>
    </header>
  );
}
