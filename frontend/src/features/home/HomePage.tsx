import { useEffect, useState } from "react";

import {
  ArticleCard,
  PartnerLogo,
  PressCard,
  ProjectCard,
  TestimonialCard,
  TrainingCard,
} from "@/components/cards";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { CardGrid, StatsGrid, StepsList } from "@/components/shared/blocks";
import { Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CtaButton } from "@/components/shared/SmartLink";
import type {
  Album,
  Article,
  Partner,
  PressArticle,
  Project,
  Promotion,
  PublicPage,
  Testimonial,
  Training,
} from "@/lib/api/types";
import {
  filled,
  sectionOf,
  type Card,
  type Cta,
  type Figure,
  type Heading,
  type Step,
} from "@/lib/content";
import { cn } from "@/lib/utils";

import { HomeBanner } from "./HomeBanner";
import { PromotionPopup } from "./promotions";

export interface HomeData {
  page: PublicPage | null;
  trainings: Training[];
  testimonials: Testimonial[];
  projects: Project[];
  articles: Article[];
  partners: Partner[];
  albums: Album[];
  pressArticles: PressArticle[];
  promotions: Promotion[];
}

type HeroSection = Heading & {
  highlight?: string;
  primaryCtaLabel?: string;
  primaryCtaUrl?: string;
  secondaryCtaLabel?: string;
  secondaryCtaUrl?: string;
  images?: { imageUrl: string; alt?: string }[];
};

/** Titre de la bannière, avec le mot mis en valeur souligné aux couleurs de la marque. */
function HighlightedTitle({ title, highlight }: { title: string; highlight?: string | undefined }) {
  if (!filled(highlight) || !title.includes(highlight)) return <>{title}</>;
  const [before, after] = title.split(highlight);
  return (
    <>
      {before}
      <span className="bg-[linear-gradient(var(--color-brand-accent),var(--color-brand-accent))] bg-[length:100%_0.12em] bg-bottom bg-no-repeat text-brand-green animate-[hero-highlight_900ms_ease-out_400ms_both]">
        {highlight}
      </span>
      {after}
    </>
  );
}

function HomeHero({ hero }: { hero: HeroSection | undefined }) {
  const images = hero?.images ?? [];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (images.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % images.length), 5000);
    return () => window.clearInterval(timer);
  }, [images.length]);

  const title = filled(hero?.title) ? hero.title : "Simplon Mauritanie";
  const image = images[index];

  return (
    <section className="relative isolate overflow-hidden bg-primary text-primary-foreground dark:bg-card">
      <div
        aria-hidden="true"
        className="absolute -left-32 top-10 -z-10 size-[28rem] rounded-full bg-brand-green/25 blur-3xl animate-[hero-drift_18s_ease-in-out_infinite]"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-40 right-0 -z-10 size-[30rem] rounded-full bg-brand-accent/25 blur-3xl animate-[hero-drift_22s_ease-in-out_infinite_reverse]"
      />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-28">
        <div>
          {filled(hero?.eyebrow) && (
            <p className="inline-flex rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-green">
              {hero.eyebrow}
            </p>
          )}
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-6xl">
            <HighlightedTitle title={title} highlight={hero?.highlight} />
          </h1>
          {filled(hero?.description) && (
            <p className="mt-6 max-w-xl text-lg leading-8 text-primary-foreground/80">
              {hero.description}
            </p>
          )}
          <div className="mt-10 flex flex-wrap gap-4">
            <CtaButton label={hero?.primaryCtaLabel} href={hero?.primaryCtaUrl} />
            <CtaButton
              label={hero?.secondaryCtaLabel}
              href={hero?.secondaryCtaUrl}
              variant="light"
            />
          </div>
        </div>
        <div className="relative">
          <div
            className="absolute -inset-4 -z-10 rotate-3 rounded-[2.5rem] bg-brand-green/30"
            aria-hidden="true"
          />
          <div className="overflow-hidden rounded-[2rem] shadow-2xl animate-[hero-unveil_1200ms_cubic-bezier(0.65,0,0.35,1)_both]">
            {image ? (
              <img
                key={image.imageUrl}
                src={image.imageUrl}
                alt={image.alt ?? ""}
                className="aspect-[4/5] w-full object-cover animate-[hero-slide-wipe_1800ms_cubic-bezier(0.65,0,0.35,1)_both]"
              />
            ) : (
              <MediaImage src={null} alt="Simplon Mauritanie" className="aspect-[4/5] w-full" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function SplitSection({
  section,
  imageUrl,
  reverse = false,
  children,
  tone = "default",
}: {
  section: (Heading & Cta) | undefined;
  imageUrl?: string | undefined;
  reverse?: boolean;
  children?: React.ReactNode;
  tone?: "default" | "muted";
}) {
  if (!section) return null;
  return (
    <Section tone={tone}>
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <Reveal className={cn(reverse && "lg:order-last")}>
          <MediaImage src={imageUrl} alt="" className="aspect-[5/4] w-full rounded-[2rem]" />
        </Reveal>
        <div>
          <SectionHeading heading={section} />
          {children}
          <CtaButton
            label={section.ctaLabel}
            href={section.ctaUrl}
            variant="secondary"
            className="mt-8"
          />
        </div>
      </div>
    </Section>
  );
}

/** Page d'accueil : sections du back-office (Accueil) et contenus mis en avant. */
export function HomePage({ data }: { data: HomeData }) {
  const { page } = data;
  const featuredTrainings = (
    data.trainings.some((t) => t.isFeatured)
      ? data.trainings.filter((t) => t.isFeatured)
      : data.trainings
  ).slice(0, 6);
  const featuredProjects = (
    data.projects.some((p) => p.isFeatured)
      ? data.projects.filter((p) => p.isFeatured)
      : data.projects
  ).slice(0, 3);
  const featuredPartners = data.partners.filter((partner) => partner.isFeatured).slice(0, 12);
  const slides = data.promotions.filter((promotion) => promotion.kind === "slide");
  const popups = data.promotions.filter((promotion) => promotion.kind === "popup");

  const about = sectionOf<Heading & Cta & { imageUrl?: string; highlights?: Card[] }>(
    page,
    "about",
  );
  const trainings = sectionOf(page, "trainings");
  const impact = sectionOf<Heading & { figures?: Figure[] }>(page, "impact");
  const recruitment = sectionOf<Heading & Cta & { imageUrl?: string; steps?: Step[] }>(
    page,
    "recruitment",
  );
  const testimonials = sectionOf(page, "testimonials");
  const projects = sectionOf(page, "projects");
  const news = sectionOf(page, "news");
  const media = sectionOf(page, "media");
  const partners = sectionOf(page, "partners");
  const partnerCta = sectionOf<Heading & Cta & { imageUrl?: string }>(page, "partnerCta");
  const latestPhotos = data.albums
    .flatMap((album) => album.photos.map((photo) => ({ photo, album: album.title })))
    .slice(0, 6);

  return (
    <SiteLayout contactCta={false}>
      {/* Bannière : le diaporama du back-office ; la section « hero » ne sert que s'il n'y a aucune diapositive. */}
      {slides.length > 0 ? (
        <HomeBanner slides={slides} />
      ) : (
        <HomeHero hero={sectionOf<HeroSection>(page, "hero")} />
      )}

      <SplitSection section={about} imageUrl={about?.imageUrl}>
        <div className="mt-8">
          <CardGrid cards={about?.highlights} columns={2} />
        </div>
      </SplitSection>

      {trainings && featuredTrainings.length > 0 && (
        <Section tone="muted">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading heading={trainings} />
            <CtaButton label={trainings.ctaLabel} href={trainings.ctaUrl} variant="secondary" />
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredTrainings.map((training, index) => (
              <Reveal key={training.id} delay={index * 80}>
                <TrainingCard training={training} />
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      {impact && (
        <Section tone="primary">
          <SectionHeading heading={impact} inverse align="center" />
          <div className="mt-12">
            <StatsGrid figures={impact.figures} inverse />
          </div>
        </Section>
      )}

      <SplitSection section={recruitment} imageUrl={recruitment?.imageUrl} reverse>
        <div className="mt-8">
          <StepsList steps={recruitment?.steps} />
        </div>
      </SplitSection>

      {testimonials && data.testimonials.length > 0 && (
        <Section tone="muted">
          <SectionHeading heading={testimonials} align="center" />
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.testimonials.slice(0, 6).map((testimonial, index) => (
              <Reveal key={testimonial.id} delay={index * 80}>
                <TestimonialCard testimonial={testimonial} />
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      {projects && featuredProjects.length > 0 && (
        <Section>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading heading={projects} />
            <CtaButton label={projects.ctaLabel} href={projects.ctaUrl} variant="secondary" />
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </Section>
      )}

      {news && data.articles.length > 0 && (
        <Section tone="muted">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading heading={news} />
            <CtaButton label={news.ctaLabel} href={news.ctaUrl} variant="secondary" />
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {data.articles.slice(0, 3).map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </Section>
      )}

      {media && (latestPhotos.length > 0 || data.pressArticles.length > 0) && (
        <Section>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading heading={media} />
            <CtaButton label={media.ctaLabel} href={media.ctaUrl} variant="secondary" />
          </div>
          <div className="mt-12 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {latestPhotos.map(({ photo, album }) => (
                <li key={photo}>
                  <img
                    src={photo}
                    alt={album}
                    loading="lazy"
                    className="aspect-square w-full rounded-2xl object-cover"
                  />
                </li>
              ))}
            </ul>
            <div className="space-y-4">
              {data.pressArticles.slice(0, 3).map((article) => (
                <PressCard key={article.id} article={article} />
              ))}
            </div>
          </div>
        </Section>
      )}

      {partners && featuredPartners.length > 0 && (
        <Section tone="muted">
          <SectionHeading heading={partners} align="center" />
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {featuredPartners.map((partner) => (
              <PartnerLogo key={partner.id} partner={partner} />
            ))}
          </div>
        </Section>
      )}

      {partnerCta && (
        <Section>
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-accent px-8 py-14 text-white sm:px-14">
            {filled(partnerCta.imageUrl) && (
              <img
                src={partnerCta.imageUrl}
                alt=""
                className="absolute inset-0 -z-10 size-full object-cover opacity-20"
              />
            )}
            <div className="max-w-2xl">
              {filled(partnerCta.eyebrow) && (
                <p className="text-xs font-bold uppercase tracking-wider text-white/80">
                  {partnerCta.eyebrow}
                </p>
              )}
              <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">{partnerCta.title}</h2>
              {filled(partnerCta.description) && (
                <p className="mt-4 text-lg leading-8 text-white/85">{partnerCta.description}</p>
              )}
              <CtaButton
                label={partnerCta.ctaLabel}
                href={partnerCta.ctaUrl}
                variant="light"
                className="mt-8"
              />
            </div>
          </div>
        </Section>
      )}

      <PromotionPopup popups={popups} />
    </SiteLayout>
  );
}
