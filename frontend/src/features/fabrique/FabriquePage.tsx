import { JobOfferCard } from "@/components/cards";
import { PageHero, type HeroContent } from "@/components/layout/PageHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { CardGrid, StatsGrid, StepsList } from "@/components/shared/blocks";
import { Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { Paragraphs } from "@/components/shared/Prose";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CtaButton } from "@/components/shared/SmartLink";
import type { JobOffer, PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Card, type Figure, type Heading, type Step } from "@/lib/content";

export interface FabriqueData {
  page: PublicPage | null;
  jobOffers: JobOffer[];
}

/** La Fabrique : histoire, pédagogie, valeurs, chiffres, recrutement et offres d'emploi. */
export function FabriquePage({ data }: { data: FabriqueData }) {
  const { page } = data;
  const story = sectionOf<Heading & { imageUrl?: string; videoUrl?: string }>(page, "story");
  const pedagogy = sectionOf<Heading & { imageUrl?: string; items?: Card[] }>(page, "pedagogy");
  const values = sectionOf<Heading & { items?: Card[] }>(page, "values");
  const figures = sectionOf<Heading & { figures?: Figure[] }>(page, "figures");
  const recruitment = sectionOf<Heading & { steps?: Step[] }>(page, "recruitment");
  const jobs = sectionOf<Heading & { spontaneousTitle?: string; spontaneousText?: string }>(
    page,
    "jobs",
  );

  return (
    <SiteLayout>
      <PageHero hero={sectionOf<HeroContent>(page, "hero")} fallbackTitle="La Fabrique" />

      {story && (
        <Section>
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading heading={{ eyebrow: story.eyebrow, title: story.title }} />
              <Paragraphs text={story.description} className="mt-6" />
            </div>
            {filled(story.videoUrl) &&
            /^https?:\/\/(www\.)?(youtube|youtu\.be|vimeo)/.test(story.videoUrl) ? (
              <iframe
                src={story.videoUrl
                  .replace("watch?v=", "embed/")
                  .replace("youtu.be/", "youtube.com/embed/")}
                title={story.title ?? "Vidéo de présentation"}
                loading="lazy"
                allow="accelerometer; encrypted-media; picture-in-picture"
                allowFullScreen
                className="aspect-video w-full rounded-[2rem]"
              />
            ) : filled(story.videoUrl) ? (
              <video
                src={story.videoUrl}
                controls
                poster={story.imageUrl}
                className="aspect-video w-full rounded-[2rem]"
              />
            ) : (
              <MediaImage
                src={story.imageUrl}
                alt=""
                className="aspect-[5/4] w-full rounded-[2rem]"
              />
            )}
          </div>
        </Section>
      )}

      {pedagogy && (
        <Section tone="muted">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <SectionHeading heading={pedagogy} />
              <MediaImage
                src={pedagogy.imageUrl}
                alt=""
                className="mt-8 hidden aspect-[4/3] w-full rounded-[2rem] lg:block"
              />
            </div>
            <CardGrid cards={pedagogy.items} columns={2} />
          </div>
        </Section>
      )}

      {values && (
        <Section>
          <SectionHeading heading={values} align="center" />
          <div className="mt-12">
            <CardGrid cards={values.items} />
          </div>
        </Section>
      )}

      {figures && (figures.figures?.length ?? 0) > 0 && (
        <Section tone="primary">
          <SectionHeading heading={figures} inverse align="center" />
          <div className="mt-12">
            <StatsGrid figures={figures.figures} inverse />
          </div>
        </Section>
      )}

      {recruitment && (
        <Section tone="muted">
          <SectionHeading heading={recruitment} />
          <div className="mt-12">
            <StepsList steps={recruitment.steps} />
          </div>
        </Section>
      )}

      {jobs && (
        <Section id="nous-rejoindre">
          <SectionHeading heading={jobs} />
          {data.jobOffers.length > 0 && (
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.jobOffers.slice(0, 6).map((offer) => (
                <JobOfferCard key={offer.id} offer={offer} />
              ))}
            </div>
          )}
          <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-3xl bg-brand-green-soft p-8 md:flex-row md:items-center dark:bg-primary/30">
            <div>
              <h3 className="text-2xl font-bold text-primary dark:text-foreground">
                {jobs.spontaneousTitle || "Candidature spontanée"}
              </h3>
              {filled(jobs.spontaneousText) && (
                <p className="mt-2 text-muted-foreground">{jobs.spontaneousText}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              <CtaButton label="Toutes les offres" href="/la-fabrique/offres" variant="secondary" />
              <CtaButton label="Candidature spontanée" href="/la-fabrique/candidature-spontanee" />
            </div>
          </div>
        </Section>
      )}
    </SiteLayout>
  );
}
