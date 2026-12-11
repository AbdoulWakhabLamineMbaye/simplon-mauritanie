import { SiteLayout } from "@/components/layout/SiteLayout";
import { SlantedHero } from "@/components/layout/SlantedHero";
import type { Faq, PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Heading } from "@/lib/content";

import { FaqSection } from "./sections";

/**
 * FAQ, d'après la maquette de Simplon Sénégal : bandeau rouge incliné, puis toutes les questions publiées
 * sur deux colonnes. Le contenu vient de Pages › FAQ ; les questions se gèrent dans « FAQ ».
 */
export function FaqPage({ page, faqs }: { page: PublicPage | null; faqs: Faq[] }) {
  const hero = sectionOf<Heading>(page, "hero");
  return (
    <SiteLayout contactCta={false}>
      <SlantedHero title={filled(hero?.title) ? hero.title : "FAQ"} badge={hero?.eyebrow} />
      <FaqSection heading={sectionOf<Heading>(page, "questions")} faqs={faqs} />
    </SiteLayout>
  );
}
