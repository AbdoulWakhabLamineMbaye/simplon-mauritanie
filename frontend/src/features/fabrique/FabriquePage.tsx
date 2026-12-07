import { SiteLayout } from "@/components/layout/SiteLayout";
import type { PublicPage } from "@/lib/api/types";
import { sectionOf, type Figure, type Heading } from "@/lib/content";

import { FIGURE_CARDS } from "./figures";
import {
  FabriqueHero,
  type FabriqueHeroContent,
  FiguresSection,
  JoinSection,
  MissionsSection,
  type MissionsContent,
  PedagogySection,
  type PedagogyContent,
} from "./sections";

export interface FabriqueData {
  page: PublicPage | null;
}

/**
 * La Fabrique, d'après la maquette de Simplon Sénégal. Tout le contenu vient de Pages › La Fabrique :
 *  - bannière : « Bannière » (+ image et vidéo de « Notre histoire ») ;
 *  - « Notre pédagogie » : une pastille par carte ;
 *  - carrousel des missions : « Nos valeurs » ;
 *  - mosaïque : les 4 premiers « Chiffres clés » ; les suivants (en %) deviennent les jauges du bloc final ;
 *  - bloc final : en-tête de « Nous rejoindre », photo de « Notre histoire ».
 * La newsletter et le pied de page viennent du gabarit commun (sans le bloc « Parlons de votre projet »).
 */
export function FabriquePage({ data }: { data: FabriqueData }) {
  const { page } = data;
  const story = sectionOf<{ imageUrl?: string; videoUrl?: string }>(page, "story");
  const figures = sectionOf<Heading & { figures?: Figure[] }>(page, "figures");

  return (
    <SiteLayout contactCta={false}>
      <FabriqueHero
        hero={sectionOf<FabriqueHeroContent>(page, "hero")}
        fallbackImageUrl={story?.imageUrl}
        videoUrl={story?.videoUrl}
      />
      <PedagogySection pedagogy={sectionOf<PedagogyContent>(page, "pedagogy")} />
      <MissionsSection missions={sectionOf<MissionsContent>(page, "values")} />
      <FiguresSection figures={figures} />
      <JoinSection
        join={sectionOf<Heading>(page, "jobs")}
        imageUrl={story?.imageUrl}
        gauges={(figures?.figures ?? []).slice(FIGURE_CARDS)}
      />
      <div aria-hidden="true" className="h-10 lg:h-14" />
    </SiteLayout>
  );
}
