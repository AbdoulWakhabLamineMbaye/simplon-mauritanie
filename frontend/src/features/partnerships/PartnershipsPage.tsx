import { SiteLayout } from "@/components/layout/SiteLayout";
import { SlantedHero } from "@/components/layout/SlantedHero";
import { FaqList } from "@/components/shared/FaqList";
import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { Faq, Partner, PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Heading } from "@/lib/content";

import {
  EngagementCards,
  type EngagementContent,
  NetworkSection,
  type NetworkContent,
  PartnersSection,
  type PartnersContent,
} from "./sections";

export interface PartnershipsData {
  page: PublicPage | null;
  partners: Partner[];
  faqs: Faq[];
}

/**
 * Partenariats, d'après la maquette de Simplon Sénégal. Tout le contenu vient de Pages › Partenariats :
 * bandeau rouge, réseau d'entreprises, engagement solidaire et fabriques (cartes « Faire une demande »),
 * puis les partenaires par famille. Le formulaire est sur sa propre page (/partenariats/demande). La FAQ
 * s'ajoute en bas quand des questions « Partenariats » sont publiées.
 */
export function PartnershipsPage({ data }: { data: PartnershipsData }) {
  const { page } = data;
  const hero = sectionOf<Heading>(page, "hero");
  const faq = sectionOf(page, "faq");

  return (
    <SiteLayout contactCta={false}>
      <SlantedHero
        title={filled(hero?.title) ? hero.title : "Partenariats"}
        badge={hero?.eyebrow}
      />
      <NetworkSection network={sectionOf<NetworkContent>(page, "network")} />
      <EngagementCards
        content={sectionOf<EngagementContent>(page, "solidarity")}
        engagement="funding"
      />
      {/* Même fond que le bloc précédent : les deux se suivent sans coupure, comme sur la maquette. */}
      <EngagementCards
        content={sectionOf<EngagementContent>(page, "fabriques")}
        engagement="fabrique"
        className="pt-0 lg:pt-0"
      />
      <PartnersSection
        content={sectionOf<PartnersContent>(page, "partners")}
        partners={data.partners}
      />

      {faq && data.faqs.some((item) => item.scope === "partnerships") && (
        <Section tone="muted">
          <SectionHeading heading={faq} />
          <div className="mt-10 max-w-3xl">
            <FaqList faqs={data.faqs} scope="partnerships" />
          </div>
        </Section>
      )}
    </SiteLayout>
  );
}
