import { SiteLayout } from "@/components/layout/SiteLayout";
import { SlantedHero } from "@/components/layout/SlantedHero";
import { EmptyState } from "@/components/shared/blocks";
import { FaqList } from "@/components/shared/FaqList";
import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { Faq, Intake, PublicPage, Training } from "@/lib/api/types";
import { filled, sectionOf, type Heading } from "@/lib/content";
import { splitIntakes } from "@/lib/intakes";

import { IntakesSection } from "./IntakesSection";

export interface IntakesData {
  page: PublicPage | null;
  intakes: Intake[];
  trainings: Training[];
  faqs: Faq[];
}

/**
 * Rentrées (maquette Simplon Sénégal) : bandeau rouge, formations à venir (« S'inscrire maintenant » →
 * page Candidater quand les candidatures sont ouvertes), sessions en cours, puis FAQ. Titres et textes :
 * back-office (Pages › Rentrées).
 */
export function IntakesPage({ data }: { data: IntakesData }) {
  const { page } = data;
  const hero = sectionOf<Heading>(page, "hero");
  // À venir : pas encore commencées (ouvertes ou bientôt) ; en cours : date de début passée.
  const { upcoming, ongoing } = splitIntakes(data.intakes);
  const faq = sectionOf(page, "faq");

  return (
    <SiteLayout contactCta={false}>
      <SlantedHero
        title={filled(hero?.title) ? hero.title : "Nos rentrées"}
        badge={hero?.eyebrow}
      />

      {/* Back-office : Rentrées › Formations à venir. */}
      <IntakesSection
        id="a-venir"
        heading={sectionOf<Heading>(page, "open") ?? { title: "Formations à venir" }}
        intakes={upcoming}
        trainings={data.trainings}
        empty={
          <EmptyState
            title="Aucune rentrée annoncée pour le moment"
            text="Inscrivez-vous à la newsletter pour être prévenu·e de la prochaine ouverture des candidatures."
          />
        }
      />

      {/* Back-office : Rentrées › Sessions en cours. */}
      <IntakesSection
        id="en-cours"
        heading={sectionOf<Heading>(page, "ongoing") ?? { title: "Sessions en cours" }}
        intakes={ongoing}
        trainings={data.trainings}
      />

      {faq && data.faqs.some((item) => item.scope === "intakes") && (
        <Section tone="muted">
          <SectionHeading heading={faq} />
          <div className="mt-10 max-w-3xl">
            <FaqList faqs={data.faqs} scope="intakes" />
          </div>
        </Section>
      )}
    </SiteLayout>
  );
}
