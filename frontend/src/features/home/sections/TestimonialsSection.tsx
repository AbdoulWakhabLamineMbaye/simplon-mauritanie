import { TestimonialCard } from "@/components/cards";
import { Section } from "@/components/shared/layout";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { PublicPage, Testimonial } from "@/lib/api/types";
import { sectionOf } from "@/lib/content";

/** Accueil › « Témoignages » : les 6 premiers témoignages publiés. */
export function TestimonialsSection({
  page,
  testimonials,
}: {
  page: PublicPage | null;
  testimonials: Testimonial[];
}) {
  const heading = sectionOf(page, "testimonials");
  if (!heading || testimonials.length === 0) return null;
  return (
    <Section tone="muted">
      <SectionHeading heading={heading} align="center" />
      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {testimonials.slice(0, 6).map((testimonial, index) => (
          <Reveal key={testimonial.id} delay={index * 80}>
            <TestimonialCard testimonial={testimonial} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
