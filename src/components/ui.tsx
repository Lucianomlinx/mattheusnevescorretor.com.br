import Image from "next/image";
import type { ReactNode, SVGProps } from "react";

type Variant = "gold" | "navy" | "outline-light" | "outline-dark" | "whatsapp";

export function btn(variant: Variant = "gold", size: "md" | "lg" = "md"): string {
  const base =
    "inline-flex items-center justify-center gap-2.5 rounded-full text-center font-semibold tracking-wide sm:whitespace-nowrap transition-all duration-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";
  const sizes = {
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-[15px]",
  };
  const variants: Record<Variant, string> = {
    gold: "bg-gold-500 text-navy-950 shadow-[0_10px_30px_-10px_rgba(184,151,90,0.7)] hover:-translate-y-0.5 hover:bg-gold-400",
    navy: "bg-navy-900 text-white hover:-translate-y-0.5 hover:bg-navy-800",
    "outline-light":
      "border border-white/45 text-white backdrop-blur-sm hover:border-white hover:bg-white hover:text-navy-900",
    "outline-dark":
      "border border-navy-900/20 text-navy-900 hover:border-navy-900 hover:bg-navy-900 hover:text-white",
    whatsapp:
      "bg-[#1fa855] text-white shadow-[0_10px_30px_-10px_rgba(31,168,85,0.7)] hover:-translate-y-0.5 hover:bg-[#1a9a4e]",
  };
  return `${base} ${sizes[size]} ${variants[variant]}`;
}

export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
    </svg>
  );
}

/** Imagem otimizada para arquivos locais; URLs externas são servidas sem otimização. */
export function PropertyImage({
  src,
  alt,
  sizes,
  priority,
  eager,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  /** Pré-carrega no <head>: use só na imagem LCP da primeira dobra. */
  priority?: boolean;
  /** Carrega imediatamente sem preload (imagem visível que não é única candidata a LCP). */
  eager?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={priority}
      loading={eager && !priority ? "eager" : undefined}
      unoptimized={!src.startsWith("/")}
      className={className}
    />
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  tone = "dark",
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
}) {
  const center = align === "center";
  return (
    <div className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && (
        <p
          className={`mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] ${
            center ? "justify-center" : ""
          } ${tone === "light" ? "text-gold-300" : "text-gold-600"}`}
        >
          <span className="h-px w-8 bg-gold-500" aria-hidden="true" />
          {eyebrow}
          {center && <span className="h-px w-8 bg-gold-500" aria-hidden="true" />}
        </p>
      )}
      <h2
        className={`text-3xl leading-[1.12] sm:text-4xl lg:text-[2.75rem] ${
          tone === "light" ? "text-white" : "text-navy-900"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-5 text-base leading-relaxed sm:text-lg ${
            tone === "light" ? "text-white/70" : "text-navy-600"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function Gold({ children }: { children: ReactNode }) {
  return <em className="font-serif italic text-gold-500">{children}</em>;
}
