import { PartnerLogo } from "@/components/cards";
import { PartnershipForm } from "@/components/forms/PartnershipForm";
import { PageHero, type HeroContent } from "@/components/layout/PageHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { CardGrid } from "@/components/shared/blocks";
import { FaqList } from "@/components/shared/FaqList";
import { Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { Faq, Partner, PartnerCategory, PublicPage } from "@/lib/api/types";
import { sectionOf, type Card, type Heading } from "@/lib/content";
import { PARTNER_CATEGORY_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface PartnershipsData {
  page: PublicPage | null;
  partners: Partner[];
  faqs: Faq[];
}

type EngagementSection = Heading & { imageUrl?: string; cards?: Card[] };

function Engagement({
  section,
  tone,
  reverse,
}: {
  section: EngagementSection | undefined;
  tone: "default" | "muted";
  reverse?: boolean;
}) {
  if (!section) return null;
  return (
    <Section tone={tone}>
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <MediaImage
          src={section.imageUrl}
          alt=""
          className={cn("aspect-[5/4] w-full rounded-[2rem]", reverse && "lg:order-last")}
        />
        <div>
          <SectionHeading heading={section} />
          <div className="mt-8">
            <CardGrid cards={section.cards} columns={2} />
          </div>
        </div>
      </div>
    </Section>
  );
}

const CATEGORY_ORDER: PartnerCategory[] = [
  "recruiter",
  "pedagogical",
  "social_impact",
  "funder",
  "institutional",
];

/** Partenariats : réseau d'entreprises, engagement solidaire, fabriques, partenaires et formulaire. */
export function PartnershipsPage({ data }: { data: PartnershipsData }) {
  const { page } = data;
  const partners = sectionOf(page, "partners");
  const form = sectionOf<Heading & { successMessage?: string }>(page, "form");
  const faq = sectionOf(page, "faq");
  const groups = CATEGORY_ORDER.map((category) => ({
    category,
    partners: data.partners.filter((partner) => partner.category === category),
  })).filter((group) => group.partners.length > 0);

  return (
    <SiteLayout>
      <PageHero hero={sectionOf<HeroContent>(page, "hero")} fallbackTitle="Partenariats" />
      <Engagement section={sectionOf<EngagementSection>(page, "network")} tone="default" />
      <Engagement section={sectionOf<EngagementSection>(page, "solidarity")} tone="muted" reverse />
      <Engagement section={sectionOf<EngagementSection>(page, "fabriques")} tone="default" />

      {partners && groups.length > 0 && (
        <Section tone="muted">
          <SectionHeading heading={partners} align="center" />
          <div className="mt-12 space-y-12">
            {groups.map((group) => (
              <div key={group.category}>
                <h3 className="text-lg font-bold text-primary dark:text-foreground">
                  {PARTNER_CATEGORY_LABELS[group.category]}
                </h3>
                <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                  {group.partners.map((partner) => (
                    <PartnerLogo key={partner.id} partner={partner} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section id="devenir-partenaire">
        <div className="mx-auto max-w-4xl">
          <SectionHeading heading={form ?? { title: "Devenir partenaire" }} />
          <div className="mt-10 rounded-3xl border border-border bg-card p-6 sm:p-10">
            <PartnershipForm
              successMessage={form?.successMessage || "Votre demande est bien enregistrée."}
            />
          </div>
        </div>
      </Section>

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
