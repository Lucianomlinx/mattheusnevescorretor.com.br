"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { site } from "@/config/site";
import { WhatsAppIcon } from "@/components/ui";
import { generalMessage, waLink } from "@/lib/whatsapp";

/** Botão flutuante presente em todas as páginas. Em páginas de imóvel, a mensagem identifica o imóvel. */
export function WhatsAppFloat() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => setVisible(window.scrollY > 280);
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility);

    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, []);

  if (pathname.startsWith("/admin")) return null;

  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!pathname.startsWith("/imoveis/")) return;
    e.preventDefault();
    const heading = document.querySelector("h1")?.textContent?.trim();
    const message = heading
      ? `Olá! Tenho interesse no imóvel "${heading}" que vi no seu site: ${window.location.href}`
      : generalMessage;
    window.open(waLink(message), "_blank", "noopener,noreferrer");
  };

  return (
    <a
      href={waLink(generalMessage)}
      onClick={onClick}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Falar com ${site.name} no WhatsApp`}
      className={`group fixed right-5 bottom-5 z-40 flex items-center gap-3 transition-all duration-500 sm:right-7 sm:bottom-7 ${
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <span className="pointer-events-none hidden translate-x-2 rounded-full bg-navy-950 px-4 py-2 text-xs font-semibold text-white opacity-0 shadow-xl transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 md:block">
        Fale com um especialista
      </span>
      <span className="relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-6px_rgba(37,211,102,0.7)] transition-transform duration-300 group-hover:scale-110 sm:h-16 sm:w-16">
        <span className="absolute inset-0 animate-ping-slow rounded-full bg-[#25D366]" aria-hidden="true" />
        <WhatsAppIcon className="relative h-7 w-7 sm:h-8 sm:w-8" />
      </span>
    </a>
  );
}
