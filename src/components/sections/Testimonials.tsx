import type { Testimonial } from "@/db/schema";
import { Gold, SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { TestimonialCard } from "@/components/TestimonialCard";
import { TestimonialsCarousel } from "@/components/TestimonialsCarousel";

export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const count = testimonials.length;
  if (count === 0) return null;

  return (
    <section className="container-x py-24 sm:py-32" aria-labelledby="depoimentos">
      <Reveal>
        <div id="depoimentos">
          <SectionHeading
            align="center"
            eyebrow="Credibilidade"
            title={
              <>
                Quem confiou, <Gold>recomenda</Gold>
              </>
            }
            subtitle="A experiência de quem já comprou, vendeu ou investiu com nosso acompanhamento."
          />
        </div>
      </Reveal>

      {count === 1 ? (
        <Reveal delay={100}>
          <div className="mx-auto mt-14 max-w-xl">
            <TestimonialCard testimonial={testimonials[0]} />
          </div>
        </Reveal>
      ) : (
        <TestimonialsCarousel testimonials={testimonials} />
      )}
    </section>
  );
}
