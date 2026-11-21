import { site } from "@/config/site";
import Image from "next/image";

/**
 * Lockup oficial em SVG:
 * light = true  -> fundo escuro/azul-marinho (Footer / Hero) -> logoareia.svg
 * light = false -> fundo claro/branco (Header) -> logoazul.svg
 */
export function Logo({ light = true }: { light?: boolean }) {
  const src = light ? "/fotos/logos/logoareia.svg" : "/fotos/logos/logoazul.svg";

  return (
    <span className="inline-flex items-center">
      <Image
        src={src}
        alt={`${site.name} - ${site.tagline}`}
        width={826}
        height={210}
        className="block h-9 w-auto object-contain sm:h-10"
      />
    </span>
  );
}