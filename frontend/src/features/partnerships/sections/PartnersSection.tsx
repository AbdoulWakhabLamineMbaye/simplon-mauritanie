import { useId } from "react";

import { AccentHeading } from "@/components/shared/AccentHeading";
import { Section } from "@/components/shared/layout";
import { LogoCarousel } from "@/components/shared/LogoCarousel";
import type { Partner, PartnerCategory } from "@/lib/api/types";
import { filled, type Heading } from "@/lib/content";
import { PARTNER_CATEGORY_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface PartnerGroup {
  category: PartnerCategory;
  title: string;
  text?: string | undefined;
}

export type PartnersContent = Heading & { groups?: PartnerGroup[] };

/** Logos par diapositive (deux lignes de deux). */
const LOGOS_PER_SLIDE = 4;

/**
 * Familles à afficher : celles du back-office, sinon (section pas encore mise à jour) une par catégorie qui a
 * des partenaires, titrée par le nom de la catégorie.
 */
function partnerGroups(content: PartnersContent | undefined, partners: Partner[]): PartnerGroup[] {
  const groups = (content?.groups ?? []).filter((group) => filled(group.title));
  if (groups.length > 0) return groups;
  // Même ordre qu'avant la refonte (recruteurs, pédagogiques, impact social, financeurs, institutionnels).
  const categories = (Object.keys(PARTNER_CATEGORY_LABELS) as PartnerCategory[]).filter(
    (category) => partners.some((partner) => partner.category === category),
  );
  return categories.map((category) => ({ category, title: PARTNER_CATEGORY_LABELS[category] }));
}

/**
 * Partenariats › « Nos partenaires » : en-tête centré souligné, puis un bloc par famille, logos en diaporama
 * (quatre à la fois, défilement automatique) d'un côté, titre et texte de l'autre (côtés alternés).
 */
export function PartnersSection({
  content,
  partners,
}: {
  content: PartnersContent | undefined;
  partners: Partner[];
}) {
  const id = useId();
  if (!content || !filled(content.title)) return null;
  const groups = partnerGroups(content, partners);

  return (
    <Section labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      <AccentHeading heading={content} id={`${id}-titre`} align="center" underline />
      <div className="mt-14 space-y-16 lg:space-y-20">
        {groups.map((group, index) => (
          <div
            key={`${group.category}-${index}`}
            className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
          >
            <LogoCarousel
              label={group.title}
              perSlide={LOGOS_PER_SLIDE}
              columns={2}
              partners={partners.filter((partner) => partner.category === group.category)}
              className={cn("max-w-md", index % 2 === 1 && "lg:order-last")}
            />
            <div className="max-w-xl">
              <h3 className="text-2xl font-semibold leading-snug text-brand-blue dark:text-foreground">
                {group.title}
              </h3>
              {filled(group.text) && (
                <p className="mt-4 leading-7 text-muted-foreground">{group.text}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
