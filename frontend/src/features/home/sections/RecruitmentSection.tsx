import { StepsList } from "@/components/shared/blocks";
import type { PublicPage } from "@/lib/api/types";
import { sectionOf, type Cta, type Heading, type Step } from "@/lib/content";

import { SplitSection } from "./SplitSection";

/** Accueil › « Recrutement » : étapes pour candidater, image à droite (Pages › Accueil › Recrutement). */
export function RecruitmentSection({ page }: { page: PublicPage | null }) {
  const recruitment = sectionOf<Heading & Cta & { imageUrl?: string; steps?: Step[] }>(
    page,
    "recruitment",
  );
  return (
    <SplitSection section={recruitment} imageUrl={recruitment?.imageUrl} reverse>
      <div className="mt-8">
        <StepsList steps={recruitment?.steps} />
      </div>
    </SplitSection>
  );
}
