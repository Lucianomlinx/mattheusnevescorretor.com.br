"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Testimonial } from "@/db/schema";
import { TestimonialCard } from "@/components/TestimonialCard";

const AUTOPLAY_MS = 4500;
const MIN_SET_SIZE = 6;
const CARD = "w-[85%] shrink-0 snap-start sm:w-[26rem]";

/**
 * Carrossel horizontal infinito. A lista é repetida em 3 blocos iguais e o
 * scroll é mantido no bloco do meio, então o avanço nunca "bate no fim".
 * Avança sozinho; pausa com mouse, foco ou toque; setas e swipe seguem ativos.
 */
export function TestimonialsCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cada bloco precisa ser mais largo que a tela: repete a lista até ter MIN_SET_SIZE cards.
  const set = useMemo(() => {
    const repeats = Math.ceil(MIN_SET_SIZE / testimonials.length);
    return Array.from({ length: repeats }, () => testimonials).flat();
  }, [testimonials]);

  const metrics = useCallback(() => {
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    const second = first?.nextElementSibling as HTMLElement | null;
    if (!track || !first || !second) return null;
    const step = second.offsetLeft - first.offsetLeft;
    return { track, step, setWidth: step * set.length };
  }, [set.length]);

  /** Reposiciona no bloco do meio; como os blocos são idênticos, o salto é invisível. */
  const normalize = useCallback(() => {
    const m = metrics();
    if (!m) return;
    const { track, setWidth } = m;
    if (track.scrollLeft >= 2 * setWidth) track.scrollLeft -= setWidth;
    else if (track.scrollLeft < setWidth) track.scrollLeft += setWidth;
  }, [metrics]);

  const move = useCallback(
    (direction: 1 | -1) => {
      normalize();
      const m = metrics();
      if (!m) return;
      m.track.scrollBy({ left: direction * m.step, behavior: "smooth" });
    },
    [metrics, normalize],
  );

  const pause = useCallback(() => {
    pausedRef.current = true;
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
  }, []);
  const resume = useCallback((delay = 0) => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => {
      pausedRef.current = false;
    }, delay);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const m = metrics();
    if (m) track.scrollLeft = m.setWidth;

    let idle: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      clearTimeout(idle);
      idle = setTimeout(normalize, 150);
    };
    track.addEventListener("scroll", onScroll, { passive: true });

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(track);

    const timer = reduceMotion
      ? undefined
      : setInterval(() => {
          if (!pausedRef.current && visible && !document.hidden) move(1);
        }, AUTOPLAY_MS);

    return () => {
      track.removeEventListener("scroll", onScroll);
      observer.disconnect();
      clearTimeout(idle);
      if (timer) clearInterval(timer);
      if (resumeTimer.current) clearTimeout(resumeTimer.current);
    };
  }, [metrics, move, normalize]);

  const arrow =
    "absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-navy-900/10 bg-white/95 text-navy-900 shadow-lg transition hover:bg-navy-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500 md:grid";

  return (
    <div
      className="relative mt-14"
      role="region"
      aria-roledescription="carrossel"
      aria-label="Depoimentos de clientes"
      onMouseEnter={pause}
      onMouseLeave={() => resume()}
      onFocus={pause}
      onBlur={() => resume()}
      onTouchStart={pause}
      onTouchEnd={() => resume(6000)}
    >
      <button type="button" aria-label="Depoimento anterior" onClick={() => move(-1)} className={`${arrow} left-1 xl:-left-5`}>
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      <button type="button" aria-label="Próximo depoimento" onClick={() => move(1)} className={`${arrow} right-1 xl:-right-5`}>
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>

      <div
        ref={trackRef}
        tabIndex={0}
        aria-label="Lista de depoimentos"
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pt-6 pb-14 [mask-image:linear-gradient(to_right,transparent,#000_3%,#000_97%,transparent)] [-ms-overflow-style:none] [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-gold-500 sm:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {[0, 1, 2].flatMap((copy) =>
          set.map((t, i) => (
            <div key={`${copy}-${i}`} className={CARD} aria-hidden={copy !== 1 || undefined}>
              <TestimonialCard testimonial={t} />
            </div>
          )),
        )}
      </div>
    </div>
  );
}
