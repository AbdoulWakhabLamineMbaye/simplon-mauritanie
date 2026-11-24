import { useNavigate } from "@tanstack/react-router";
import { Clock, MapPin } from "lucide-react";

import { IntakeCard, TrainingCard } from "@/components/cards";
import { DetailHero, MissingContent } from "@/components/layout/DetailHero";
import { PageHero, type HeroContent } from "@/components/layout/PageHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { EmptyState, StatsGrid, StepsList } from "@/components/shared/blocks";
import { FaqList } from "@/components/shared/FaqList";
import { Container, Section } from "@/components/shared/layout";
import { BulletList, RichText } from "@/components/shared/Prose";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CtaButton } from "@/components/shared/SmartLink";
import type { Faq, Intake, PublicPage, Training, TrainingCategory } from "@/lib/api/types";
import { filled, sectionOf, type Cta, type Figure, type Heading, type Step } from "@/lib/content";
import { TRAINING_FORMAT_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface TrainingsData {
  page: PublicPage | null;
  trainings: Training[];
  categories: TrainingCategory[];
  faqs: Faq[];
}

/** Catalogue des formations, filtrable par catégorie (`?categorie=<slug>` : lien partageable). */
export function TrainingsPage({
  data,
  category,
}: {
  data: TrainingsData;
  category: string | undefined;
}) {
  const navigate = useNavigate();
  const { page } = data;
  const active = data.categories.find((item) => item.slug === category);
  const visible = active
    ? data.trainings.filter((training) => training.categoryId === active.id)
    : data.trainings;
  const categoryName = (id: string | null) => data.categories.find((item) => item.id === id)?.name;
  const stats = sectionOf<Heading & Cta & { figures?: Figure[] }>(page, "stats");
  const process = sectionOf<Heading & { steps?: Step[] }>(page, "process");
  const faq = sectionOf(page, "faq");
  const usedCategories = data.categories.filter((item) =>
    data.trainings.some((training) => training.categoryId === item.id),
  );

  const filterClass = (selected: boolean) =>
    cn(
      "rounded-full px-5 py-2 text-sm font-bold transition",
      selected
        ? "bg-primary text-primary-foreground dark:bg-brand-green dark:text-primary-foreground"
        : "bg-card text-foreground hover:bg-brand-accent-soft",
    );

  return (
    <SiteLayout>
      <PageHero hero={sectionOf<HeroContent>(page, "hero")} fallbackTitle="Formations" />
      <Section>
        {usedCategories.length > 1 && (
          <div
            role="group"
            aria-label="Filtrer par catégorie"
            className="mb-10 flex flex-wrap gap-3"
          >
            <button
              type="button"
              className={filterClass(!active)}
              aria-pressed={!active}
              onClick={() => void navigate({ to: "/formations", search: {} })}
            >
              Toutes
            </button>
            {usedCategories.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={active?.id === item.id}
                className={filterClass(active?.id === item.id)}
                onClick={() =>
                  void navigate({ to: "/formations", search: { categorie: item.slug } })
                }
              >
                {item.name}
              </button>
            ))}
          </div>
        )}
        {visible.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((training) => (
              <TrainingCard
                key={training.id}
                training={training}
                categoryName={categoryName(training.categoryId)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Aucune formation publiée pour le moment"
            text="Revenez bientôt, ou consultez les prochaines rentrées."
          />
        )}
      </Section>

      {stats && (stats.figures?.length ?? 0) > 0 && (
        <Section tone="primary">
          <SectionHeading heading={stats} inverse align="center" />
          <div className="mt-12">
            <StatsGrid figures={stats.figures} inverse />
          </div>
          <div className="mt-10 text-center">
            <CtaButton label={stats.ctaLabel} href={stats.ctaUrl} variant="light" />
          </div>
        </Section>
      )}

      {process && (
        <Section tone="muted">
          <SectionHeading heading={process} />
          <div className="mt-12">
            <StepsList steps={process.steps} />
          </div>
        </Section>
      )}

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

/** Fiche d'une formation : présentation, compétences, débouchés, prérequis et rentrées ouvertes. */
export function TrainingDetailPage({
  training,
  intakes,
}: {
  training: Training | null;
  intakes: Intake[];
}) {
  const navigate = useNavigate();
  if (!training) {
    return (
      <SiteLayout contactCta={false}>
        <MissingContent parent={PARENT} label="Formation introuvable" />
      </SiteLayout>
    );
  }
  const related = intakes.filter((intake) => intake.trainingId === training.id);
  const applyHref = filled(training.applyUrl) ? training.applyUrl : "/rentrees#candidater";

  return (
    <SiteLayout>
      <DetailHero
        parent={PARENT}
        title={training.title}
        eyebrow={training.tag}
        subtitle={training.summary}
        imageUrl={training.imageUrl}
      >
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-primary-foreground/80">
          {training.duration && (
            <li className="flex items-center gap-2">
              <Clock aria-hidden="true" className="size-4 text-brand-green" /> {training.duration}
            </li>
          )}
          <li className="flex items-center gap-2">
            <MapPin aria-hidden="true" className="size-4 text-brand-green" />{" "}
            {TRAINING_FORMAT_LABELS[training.format]}
            {training.location && ` · ${training.location}`}
          </li>
        </ul>
        <CtaButton label="Je candidate" href={applyHref} className="mt-8" />
      </DetailHero>
      <Container className="grid gap-12 py-16 lg:grid-cols-[1.3fr_0.7fr]">
        <RichText blocks={training.content} />
        <aside className="space-y-10 rounded-3xl border border-border bg-card p-7">
          <BulletList title="Compétences visées" items={training.skills} />
          <BulletList title="Débouchés" items={training.careers} />
          <BulletList title="Prérequis" items={training.prerequisites} />
        </aside>
      </Container>
      {related.length > 0 && (
        <Section tone="muted">
          <SectionHeading
            heading={{ eyebrow: "Rentrées", title: "Prochaines sessions de cette formation" }}
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((intake) => (
              <IntakeCard
                key={intake.id}
                intake={intake}
                onApply={() =>
                  void navigate({
                    to: "/rentrees",
                    search: { rentree: intake.id },
                    hash: "candidater",
                  })
                }
              />
            ))}
          </div>
        </Section>
      )}
    </SiteLayout>
  );
}
