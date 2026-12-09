import { SiteLayout } from "@/components/layout/SiteLayout";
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

import { HomeBanner } from "./HomeBanner";
import { PromotionPopup } from "./promotions";
import {
  CommunitySection,
  HomeHero,
  ImpactSection,
  MediaSection,
  NewsSection,
  PartnersSection,
  ProjectsSection,
  TestimonialsSection,
  TrainingsSection,
} from "./sections";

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

/**
 * Page d'accueil : assemble les sections (une par fichier dans ./sections). Chaque section lit son contenu
 * dans le back-office (Pages › Accueil) et ne s'affiche que si elle a de quoi s'afficher.
 */
export function HomePage({ data }: { data: HomeData }) {
  const { page } = data;
  const slides = data.promotions.filter((promotion) => promotion.kind === "slide");
  const popups = data.promotions.filter((promotion) => promotion.kind === "popup");

  return (
    <SiteLayout contactCta={false}>
      {/* Bannière : le diaporama du back-office ; la section « hero » ne sert que s'il n'y a aucune diapositive. */}
      {slides.length > 0 ? <HomeBanner slides={slides} /> : <HomeHero page={page} />}

      <TrainingsSection page={page} trainings={data.trainings} />
      <CommunitySection page={page} />
      <ImpactSection page={page} />
      <TestimonialsSection page={page} testimonials={data.testimonials} />
      <ProjectsSection page={page} projects={data.projects} />
      <MediaSection page={page} albums={data.albums} pressArticles={data.pressArticles} />
      <NewsSection page={page} articles={data.articles} />
      <PartnersSection page={page} partners={data.partners} />

      <PromotionPopup popups={popups} />
    </SiteLayout>
  );
}
