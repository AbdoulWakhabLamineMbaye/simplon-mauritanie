import { CalendarDays, Clock, MapPin } from "lucide-react";

import { JobOfferCard } from "@/components/cards";
import { ApplicantForm } from "@/components/forms/ApplicantForm";
import { DetailHero, MissingContent } from "@/components/layout/DetailHero";
import { PageHero, type HeroContent } from "@/components/layout/PageHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { EmptyState } from "@/components/shared/blocks";
import { Container, Section } from "@/components/shared/layout";
import { BulletList, Paragraphs } from "@/components/shared/Prose";
import { CtaButton } from "@/components/shared/SmartLink";
import type { JobOffer, PublicPage } from "@/lib/api/types";
import { sectionOf } from "@/lib/content";
import { CONTRACT_TYPE_LABELS, formatDate } from "@/lib/format";

const PARENT = { to: "/la-fabrique/offres", label: "Offres d’emploi" };

/** Offres d'emploi et de stage en cours (date limite non passée). */
export function JobsPage({ page, offers }: { page: PublicPage | null; offers: JobOffer[] }) {
  return (
    <SiteLayout>
      <PageHero hero={sectionOf<HeroContent>(page, "hero")} fallbackTitle="Offres d’emploi" />
      <Section>
        {offers.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <JobOfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Aucune offre en cours"
            text="Envoyez-nous une candidature spontanée : nous la conservons avec soin."
          />
        )}
        <div className="mt-10 text-center">
          <CtaButton
            label="Envoyer une candidature spontanée"
            href="/la-fabrique/candidature-spontanee"
          />
        </div>
      </Section>
    </SiteLayout>
  );
}

/** Détail d'une offre et formulaire de candidature (CV et lettre de motivation en PDF). */
export function JobDetailPage({ offer }: { offer: JobOffer | null }) {
  if (!offer) {
    return (
      <SiteLayout contactCta={false}>
        <MissingContent parent={PARENT} label="Offre introuvable" />
      </SiteLayout>
    );
  }
  return (
    <SiteLayout contactCta={false}>
      <DetailHero
        parent={PARENT}
        title={offer.title}
        eyebrow={CONTRACT_TYPE_LABELS[offer.contractType]}
        subtitle={offer.summary}
        imageUrl={offer.imageUrl}
      >
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-primary-foreground/80">
          {offer.location && (
            <li className="flex items-center gap-2">
              <MapPin aria-hidden="true" className="size-4 text-brand-green" /> {offer.location}
            </li>
          )}
          {offer.duration && (
            <li className="flex items-center gap-2">
              <Clock aria-hidden="true" className="size-4 text-brand-green" /> {offer.duration}
            </li>
          )}
          {offer.deadline && (
            <li className="flex items-center gap-2">
              <CalendarDays aria-hidden="true" className="size-4 text-brand-green" /> Candidatures
              jusqu’au {formatDate(offer.deadline)}
            </li>
          )}
        </ul>
      </DetailHero>
      <Container className="grid gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-10">
          <Paragraphs text={offer.description} />
          <BulletList title="Missions" items={offer.missions} />
          <BulletList title="Profil recherché" items={offer.profile} />
          <BulletList title="Compétences" items={offer.skills} />
        </div>
        <aside
          id="candidater"
          className="h-fit rounded-3xl border border-border bg-card p-7 lg:sticky lg:top-28"
        >
          <h2 className="text-2xl font-bold text-primary dark:text-foreground">Postuler</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Joignez votre CV et, si vous le souhaitez, une lettre de motivation.
          </p>
          <div className="mt-6">
            <ApplicantForm
              jobOfferId={offer.id}
              successMessage="Votre candidature est bien enregistrée. Vous allez recevoir un e-mail de confirmation."
            />
          </div>
        </aside>
      </Container>
    </SiteLayout>
  );
}

/** Candidature spontanée (CV en PDF). */
export function SpontaneousApplicationPage({ page }: { page: PublicPage | null }) {
  const jobs = sectionOf<{ spontaneousTitle?: string; spontaneousText?: string }>(page, "jobs");
  return (
    <SiteLayout contactCta={false}>
      <PageHero
        hero={{
          eyebrow: "Nous rejoindre",
          title: jobs?.spontaneousTitle || "Candidature spontanée",
          description: jobs?.spontaneousText ?? "",
        }}
        fallbackTitle="Candidature spontanée"
      />
      <Container className="max-w-3xl py-16">
        <ApplicantForm successMessage="Votre candidature spontanée est bien enregistrée. Merci de votre intérêt !" />
      </Container>
    </SiteLayout>
  );
}
