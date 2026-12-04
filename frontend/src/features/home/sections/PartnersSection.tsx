import { PartnerLogo } from "@/components/cards";
import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { Partner, PublicPage } from "@/lib/api/types";
import { sectionOf } from "@/lib/content";

/** Accueil › « Partenaires » : jusqu'à 12 logos de partenaires mis en avant. */
export function PartnersSection({
  page,
  partners,
}: {
  page: PublicPage | null;
  partners: Partner[];
}) {
  const heading = sectionOf(page, "partners");
  const featured = partners.filter((partner) => partner.isFeatured).slice(0, 12);
  if (!heading || featured.length === 0) return null;
  return (
    <Section tone="muted">
      <SectionHeading heading={heading} align="center" />
      <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {featured.map((partner) => (
          <PartnerLogo key={partner.id} partner={partner} />
        ))}
      </div>
    </Section>
  );
}
