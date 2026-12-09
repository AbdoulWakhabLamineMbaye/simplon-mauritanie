import { useId } from "react";

import { AccentHeading } from "@/components/shared/AccentHeading";
import { Section } from "@/components/shared/layout";
import { LogoCarousel } from "@/components/shared/LogoCarousel";
import { CtaButton } from "@/components/shared/SmartLink";
import type { Partner, PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Cta, type Heading } from "@/lib/content";

/** Logos par diapositive (trois colonnes, deux lignes). */
const LOGOS_PER_SLIDE = 6;

/**
 * Accueil › « Nos partenaires » (Pages › Accueil › Partenaires) : texte et bouton « Devenir partenaire » à
 * gauche ; à droite, les logos des partenaires mis en avant (à défaut, tous) en diaporama de six.
 */
export function PartnersSection({
  page,
  partners,
}: {
  page: PublicPage | null;
  partners: Partner[];
}) {
  const heading = sectionOf<Heading & Cta>(page, "partners");
  const id = useId();
  if (!heading || !filled(heading.title)) return null;
  const featured = partners.filter((partner) => partner.isFeatured);
  const logos = featured.length > 0 ? featured : partners;

  return (
    <Section labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <AccentHeading heading={heading} id={`${id}-titre`} />
          <CtaButton
            label={heading.ctaLabel}
            href={heading.ctaUrl}
            className="mt-7 h-11 rounded-full px-6 text-sm"
          />
        </div>
        <LogoCarousel
          partners={logos}
          label={heading.title}
          perSlide={LOGOS_PER_SLIDE}
          columns={3}
        />
      </div>
    </Section>
  );
}
