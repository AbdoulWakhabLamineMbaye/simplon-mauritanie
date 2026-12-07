import { StatsGrid } from "@/components/shared/blocks";
import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { PublicPage } from "@/lib/api/types";
import { sectionOf, type Figure, type Heading } from "@/lib/content";

/** Accueil › « Notre impact » : chiffres clés sur fond sombre (Pages › Accueil › Impact). */
export function ImpactSection({ page }: { page: PublicPage | null }) {
  const impact = sectionOf<Heading & { figures?: Figure[] }>(page, "impact");
  if (!impact) return null;
  return (
    <Section tone="primary">
      <SectionHeading heading={impact} inverse align="center" />
      <div className="mt-12">
        <StatsGrid figures={impact.figures} inverse />
      </div>
    </Section>
  );
}
