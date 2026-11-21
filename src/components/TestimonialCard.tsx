import { Quote } from "lucide-react";
import type { Testimonial } from "@/db/schema";
import { Stars } from "@/components/Stars";

export function TestimonialCard({ testimonial: t, className = "" }: { testimonial: Testimonial; className?: string }) {
  return (
    <figure
      className={`flex h-full flex-col rounded-3xl border border-navy-900/8 bg-white p-8 shadow-[0_30px_60px_-40px_rgba(13,28,56,0.4)] ${className}`}
    >
      <div className="flex items-center justify-between">
        <Quote className="h-9 w-9 text-gold-500" aria-hidden="true" />
        <Stars rating={t.rating} />
      </div>
      <blockquote className="mt-5 flex-1 text-[17px] leading-relaxed text-navy-700">“{t.quote}”</blockquote>
      <figcaption className="mt-7 flex items-center gap-4 border-t border-navy-900/8 pt-6">
        <span
          aria-hidden="true"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-navy-900 font-serif text-lg text-gold-300"
        >
          {t.name.trim().charAt(0).toUpperCase()}
        </span>
        <div>
          <p className="font-semibold text-navy-900">{t.name}</p>
          {t.role && <p className="text-sm text-navy-500">{t.role}</p>}
        </div>
      </figcaption>
    </figure>
  );
}
