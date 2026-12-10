import { SiteLayout } from "@/components/layout/SiteLayout";
import { SlantedHero } from "@/components/layout/SlantedHero";
import type { PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Heading } from "@/lib/content";

import { FIGURE_CARDS } from "./figures";
import {
  type FiguresContent,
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
 *  - bannière : « Bannière », en bandeau rouge incliné comme Formations et Partenariats ;
 *  - « Notre pédagogie » : une pastille par carte ;
 *  - carrousel des missions : « Nos valeurs » ;
 *  - « Notre impact en chiffres » : photo, les 5 premiers « Chiffres clés » et la carte du rapport ; les
 *    suivants (en %) deviennent les jauges du bloc final ;
 *  - bloc final : en-tête de « Nous rejoindre », photo de « Notre histoire ».
 * La newsletter et le pied de page viennent du gabarit commun (sans le bloc « Parlons de votre projet »).
 */
export function FabriquePage({ data }: { data: FabriqueData }) {
  const { page } = data;
  const hero = sectionOf<Heading>(page, "hero");
  const story = sectionOf<{ imageUrl?: string }>(page, "story");
  const figures = sectionOf<FiguresContent>(page, "figures");

  return (
    <SiteLayout contactCta={false}>
      <SlantedHero title={filled(hero?.title) ? hero.title : "La Fabrique"} badge={hero?.eyebrow} />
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
