import { Link } from "@tanstack/react-router";
import { CircleCheck, Clock, MapPin } from "lucide-react";

import { IntakeSessionCard } from "@/components/cards";
import { MissingContent } from "@/components/layout/DetailHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SlantedHero } from "@/components/layout/SlantedHero";
import { FaqList } from "@/components/shared/FaqList";
import { Container, Section } from "@/components/shared/layout";
import { BulletList, RichText } from "@/components/shared/Prose";
import { MediaImage } from "@/components/shared/MediaImage";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { Faq, Intake, PublicPage, Training, TrainingCategory } from "@/lib/api/types";
import { categorySlug } from "@/lib/categories";
import { filled, sectionOf, type Heading } from "@/lib/content";
import { TRAINING_FORMAT_LABELS } from "@/lib/format";

import {
  ApplicationSteps,
  MoreTrainings,
  TrainingDetailHero,
  TrainingSidebar,
  TrainingsCatalog,
  TrainingsStats,
} from "./components";

export interface TrainingsData {
  page: PublicPage | null;
  trainings: Training[];
  categories: TrainingCategory[];
  faqs: Faq[];
}

/**
 * Page Formations : bandeau rouge, chiffres clés, étapes pour candidater, puis le catalogue filtrable par
 * catégorie (`?categorie=<slug>` : lien partageable) et la FAQ. Chaque bloc est un composant de
 * src/components/formations.
 */
export function TrainingsPage({
  data,
  category,
  query,
}: {
  data: TrainingsData;
  category: string | undefined;
  /** Mots cherchés depuis la colonne « Rechercher » d'une fiche formation. */
  query?: string | undefined;
}) {
  const { page } = data;
  const hero = sectionOf<Heading>(page, "hero");
  const faq = sectionOf(page, "faq");

  return (
    <SiteLayout contactCta={false}>
      {/* Même bandeau rouge incliné que Partenariats : pastille (sur-titre) et titre. */}
      <SlantedHero title={filled(hero?.title) ? hero.title : "Formations"} badge={hero?.eyebrow} />
      <TrainingsStats page={page} />
      <ApplicationSteps page={page} />
      <TrainingsCatalog
        trainings={data.trainings}
        categories={data.categories}
        category={category}
        query={query}
      />

      {faq && data.faqs.some((item) => item.scope === "trainings") && (
        <Section>
          <SectionHeading heading={faq} />
          <div className="mt-10 max-w-3xl">
            <FaqList faqs={data.faqs} scope="trainings" />
          </div>
        </Section>
      )}
    </SiteLayout>
  );
}

const PARENT = { to: "/formations", label: "Formations" };

/**
 * Fiche d'une formation (maquette Simplon Sénégal) : bandeau rouge, présentation (image, titre, description,
 * catégorie, contenu, compétences, débouchés, prérequis) avec la colonne recherche / catégories, prochaines
 * rentrées, puis « Voir plus de formations ».
 */
export function TrainingDetailPage({
  training,
  intakes,
  trainings,
  categories,
}: {
  training: Training | null;
  intakes: Intake[];
  trainings: Training[];
  categories: TrainingCategory[];
}) {
  if (!training) {
    return (
      <SiteLayout contactCta={false}>
        <MissingContent parent={PARENT} label="Formation introuvable" />
      </SiteLayout>
    );
  }
  const related = intakes.filter((intake) => intake.trainingId === training.id);
  const category = categories.find((item) => item.id === training.categoryId);

  return (
    <SiteLayout contactCta={false}>
      <TrainingDetailHero title={training.title} badge={training.tag} />

      <Container className="grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16 lg:py-20">
        <article>
          <MediaImage
            src={training.imageUrl}
            alt=""
            className="aspect-[16/10] w-full rounded-3xl shadow-[0_24px_50px_-30px_rgba(0,0,0,0.45)]"
          />
          <h2 className="mt-8 text-2xl font-extrabold text-brand-blue dark:text-foreground sm:text-3xl">
            {training.title}
          </h2>
          {filled(training.summary) && (
            <p className="mt-4 text-lg leading-8 text-muted-foreground">{training.summary}</p>
          )}

          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-primary dark:text-foreground">
            {category && (
              <li className="flex items-center gap-2">
                <CircleCheck aria-hidden="true" className="size-5 text-brand-accent" />
                <span>
                  Catégorie :{" "}
                  <Link
                    to="/formations"
                    search={{ categorie: categorySlug(category) }}
                    hash="catalogue"
                    className="font-semibold text-brand-accent underline-offset-4 hover:underline"
                  >
                    {category.name}
                  </Link>
                </span>
              </li>
            )}
            {filled(training.duration) && (
              <li className="flex items-center gap-2">
                <Clock aria-hidden="true" className="size-5 text-brand-accent" />
                {training.duration}
              </li>
            )}
            <li className="flex items-center gap-2">
              <MapPin aria-hidden="true" className="size-5 text-brand-accent" />
              {TRAINING_FORMAT_LABELS[training.format]}
              {training.location && ` · ${training.location}`}
            </li>
          </ul>

          {training.content.length > 0 && (
            <div className="mt-12">
              <RichText blocks={training.content} />
            </div>
          )}
          {(training.skills.length > 0 ||
            training.careers.length > 0 ||
            training.prerequisites.length > 0) && (
            <div className="mt-12 grid gap-8 rounded-3xl bg-ice p-7 ring-1 ring-border/70 dark:bg-card sm:grid-cols-2">
              <BulletList title="Compétences visées" items={training.skills} />
              <BulletList title="Débouchés" items={training.careers} />
              <BulletList title="Prérequis" items={training.prerequisites} />
            </div>
          )}
        </article>

        {/* Clé : l'accordéon repart de la catégorie de chaque nouvelle fiche ouverte. */}
        <TrainingSidebar
          key={training.id}
          trainings={trainings}
          categories={categories}
          currentCategoryId={training.categoryId}
          currentTrainingId={training.id}
        />
      </Container>

      {related.length > 0 && (
        <Section tone="muted">
          <SectionHeading
            heading={{ eyebrow: "Rentrées", title: "Prochaines sessions de cette formation" }}
            variant="display"
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((intake) => (
              <IntakeSessionCard key={intake.id} intake={intake} trainingSlug={training.slug} />
            ))}
          </div>
        </Section>
      )}

      <MoreTrainings current={training} trainings={trainings} categories={categories} />
    </SiteLayout>
  );
}
