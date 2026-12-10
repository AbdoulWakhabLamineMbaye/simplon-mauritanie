import { Briefcase, CalendarDays, Clock, MapPin } from "lucide-react";

import { JobOfferCard } from "@/components/cards";
import { ApplicantForm } from "@/components/forms/ApplicantForm";
import { MissingContent } from "@/components/layout/DetailHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SlantedHero } from "@/components/layout/SlantedHero";
import { Container, Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { BulletList, Paragraphs } from "@/components/shared/Prose";
import { CtaButton } from "@/components/shared/SmartLink";
import type { JobOffer, PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Heading } from "@/lib/content";
import { CONTRACT_TYPE_LABELS, formatDate } from "@/lib/format";

const PARENT = { to: "/la-fabrique/offres", label: "Offres d’emploi" };

/**
 * Offres d'emploi et de stage en cours (date limite non passée), d'après la maquette : bandeau rouge incliné
 * (Pages › Offres d'emploi › Bannière), puis la liste, ou le message « Aucune offre » du back-office.
 */
export function JobsPage({ page, offers }: { page: PublicPage | null; offers: JobOffer[] }) {
  const hero = sectionOf<Heading>(page, "hero");
  return (
    <SiteLayout contactCta={false}>
      <SlantedHero
        title={filled(hero?.title) ? hero.title : "Nos offres et opportunités"}
        badge={hero?.eyebrow}
      />
      <Section className="py-12 lg:py-16">
        {offers.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <JobOfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        ) : (
          <NoOffers content={sectionOf<Heading>(page, "empty")} />
        )}
      </Section>
    </SiteLayout>
  );
}

/**
 * Aucune offre publiée : icône, titre et texte (Pages › Offres d'emploi › Aucune offre), puis le lien vers la
 * candidature spontanée.
 */
function NoOffers({ content }: { content: Heading | undefined }) {
  return (
    <div className="flex flex-col items-center py-8 text-center">
      <Briefcase aria-hidden="true" className="size-9 text-muted-foreground" />
      <p className="mt-4 text-xl font-medium text-primary dark:text-foreground">
        {filled(content?.title) ? content.title : "Aucune offre disponible"}
      </p>
      {filled(content?.description) && (
        <p className="mt-1 text-sm text-muted-foreground">{content.description}</p>
      )}
      {/* Sans offre, la candidature spontanée reste possible. */}
      <CtaButton
        label="Envoyer une candidature spontanée"
        href="/la-fabrique/candidature-spontanee"
        className="mt-6"
      />
    </div>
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
      <SlantedHero
        title={offer.title}
        badge={CONTRACT_TYPE_LABELS[offer.contractType]}
        back={{ to: "/la-fabrique/offres", label: "Toutes les offres" }}
      >
        {filled(offer.summary) && (
          <p className="mt-5 max-w-3xl text-lg leading-8 text-white/90">{offer.summary}</p>
        )}
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-white/90">
          {filled(offer.location) && (
            <li className="flex items-center gap-2">
              <MapPin aria-hidden="true" className="size-4" /> {offer.location}
            </li>
          )}
          {filled(offer.duration) && (
            <li className="flex items-center gap-2">
              <Clock aria-hidden="true" className="size-4" /> {offer.duration}
            </li>
          )}
          {offer.deadline && (
            <li className="flex items-center gap-2">
              <CalendarDays aria-hidden="true" className="size-4" /> Candidatures jusqu’au{" "}
              {formatDate(offer.deadline)}
            </li>
          )}
        </ul>
      </SlantedHero>
      <Container className="grid gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-10">
          {/* Le bandeau n'a pas d'image (maquette) : la photo de l'offre ouvre la description. */}
          {offer.imageUrl && (
            <MediaImage src={offer.imageUrl} alt="" className="aspect-[16/9] w-full rounded-3xl" />
          )}
          <Paragraphs text={offer.description} />
          <BulletList title="Missions" items={offer.missions} />
          <BulletList title="Profil recherché" items={offer.profile} />
          <BulletList title="Compétences" items={offer.skills} />
        </div>
        <aside
          id="candidater"
          className="h-fit rounded-3xl border border-border bg-card p-7 lg:sticky lg:top-28"
        >
          <h2 className="text-2xl font-bold text-brand-blue dark:text-foreground">Postuler</h2>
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
