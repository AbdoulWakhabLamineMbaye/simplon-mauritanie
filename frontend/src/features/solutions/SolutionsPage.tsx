import { SiteLayout } from "@/components/layout/SiteLayout";
import { SlantedHero } from "@/components/layout/SlantedHero";
import type { Faq, PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Heading } from "@/lib/content";

import {
  ActionBanner,
  type ActionContent,
  AgencySection,
  type AgencyContent,
  DomainsFaq,
  SimpliaSection,
  type SimpliaContent,
} from "./sections";

export interface SolutionsData {
  page: PublicPage | null;
  faqs: Faq[];
}

/**
 * Nos solutions, d'après la maquette de Simplon Sénégal. Tout le contenu vient de Pages › Nos solutions :
 * bandeau rouge, Simplon Solutions (section « services »), Simpl'IA (section « business »), « Nos domaines
 * de formation » (questions « Nos solutions » de la FAQ) et « Passons à l'action ».
 */
export function SolutionsPage({ data }: { data: SolutionsData }) {
  const { page } = data;
  const hero = sectionOf<Heading>(page, "hero");

  return (
    <SiteLayout contactCta={false}>
      <SlantedHero
        title={filled(hero?.title) ? hero.title : "Nos solutions"}
        badge={hero?.eyebrow}
      />
      <AgencySection agency={sectionOf<AgencyContent>(page, "services")} />
      <SimpliaSection simplia={sectionOf<SimpliaContent>(page, "business")} />
      <DomainsFaq heading={sectionOf<Heading>(page, "faq")} faqs={data.faqs} />
      <ActionBanner action={sectionOf<ActionContent>(page, "action")} />
    </SiteLayout>
  );
}
