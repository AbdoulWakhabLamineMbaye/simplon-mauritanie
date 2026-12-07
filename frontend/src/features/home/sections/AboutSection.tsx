import { CardGrid } from "@/components/shared/blocks";
import type { PublicPage } from "@/lib/api/types";
import { sectionOf, type Card, type Cta, type Heading } from "@/lib/content";

import { SplitSection } from "./SplitSection";

/** Accueil › « Qui sommes-nous » : image, texte et points forts (Pages › Accueil › À propos). */
export function AboutSection({ page }: { page: PublicPage | null }) {
  const about = sectionOf<Heading & Cta & { imageUrl?: string; highlights?: Card[] }>(
    page,
    "about",
  );
  return (
    <SplitSection section={about} imageUrl={about?.imageUrl}>
      <div className="mt-8">
        <CardGrid cards={about?.highlights} columns={2} />
      </div>
    </SplitSection>
  );
}
