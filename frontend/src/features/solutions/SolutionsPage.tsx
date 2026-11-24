import { PageHero, type HeroContent } from "@/components/layout/PageHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { CardGrid } from "@/components/shared/blocks";
import { FaqList } from "@/components/shared/FaqList";
import { Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CtaButton } from "@/components/shared/SmartLink";
import type { Faq, PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Card, type Heading } from "@/lib/content";

export interface SolutionsData {
  page: PublicPage | null;
  faqs: Faq[];
}

/** Nos solutions : services aux organisations, Simplon Business et FAQ. */
export function SolutionsPage({ data }: { data: SolutionsData }) {
  const { page } = data;
  const services = sectionOf<Heading & { items?: Card[] }>(page, "services");
  const business = sectionOf<
    Heading & {
      imageUrl?: string;
      logoUrl?: string;
      linkLabel?: string;
      linkUrl?: string;
      cards?: Card[];
    }
  >(page, "business");
  const faq = sectionOf<Heading & { imageUrl?: string }>(page, "faq");

  return (
    <SiteLayout>
      <PageHero hero={sectionOf<HeroContent>(page, "hero")} fallbackTitle="Nos solutions" />

      {services && (
        <Section>
          <SectionHeading heading={services} align="center" />
          <div className="mt-12">
            <CardGrid cards={services.items} />
          </div>
        </Section>
      )}

      {business && (
        <Section tone="primary">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              {filled(business.logoUrl) && (
                <img src={business.logoUrl} alt="Simplon Business" className="mb-6 h-12 w-auto" />
              )}
              <SectionHeading heading={business} inverse />
              <CtaButton
                label={business.linkLabel}
                href={business.linkUrl}
                variant="light"
                className="mt-8"
              />
            </div>
            <MediaImage
              src={business.imageUrl}
              alt=""
              className="aspect-[5/4] w-full rounded-[2rem]"
            />
          </div>
          {(business.cards?.length ?? 0) > 0 && (
            <div className="mt-12 [&_article]:bg-white/10 [&_article]:text-primary-foreground [&_h3]:text-primary-foreground [&_p]:text-primary-foreground/75">
              <CardGrid cards={business.cards} />
            </div>
          )}
        </Section>
      )}

      {faq && data.faqs.some((item) => item.scope === "solutions") && (
        <Section>
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <SectionHeading heading={faq} />
              <MediaImage
                src={faq.imageUrl}
                alt=""
                className="mt-8 hidden aspect-[4/5] w-full rounded-[2rem] lg:block"
              />
            </div>
            <FaqList faqs={data.faqs} scope="solutions" />
          </div>
        </Section>
      )}
    </SiteLayout>
  );
}
