import { ArrowRight } from "lucide-react";

import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { Container } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { SmartLink } from "@/components/shared/SmartLink";
import { filled } from "@/lib/content";
import { useSiteSettings } from "@/lib/site-settings";

/**
 * Invitation à s'abonner à la newsletter, au-dessus du pied de page (Paramètres › Bloc newsletter), d'après la
 * maquette : illustration à gauche ; titre, texte, champ e-mail avec son bouton et « Vous avez une question ?
 * Nous écrire → » à droite.
 */
export function NewsletterBlock() {
  const { newsletter } = useSiteSettings();
  const hasQuestion = filled(newsletter.questionLabel) && filled(newsletter.questionUrl);

  return (
    <section aria-labelledby="newsletter-title" data-scroll-reveal className="bg-background">
      <Container className="grid items-center gap-10 py-12 md:grid-cols-2 lg:gap-16 lg:py-16">
        <MediaImage
          src={newsletter.imageUrl}
          alt=""
          className="hidden aspect-[8/5] w-full rounded-[2rem] bg-ice object-contain md:block dark:bg-card"
        />
        <div>
          {filled(newsletter.eyebrow) && (
            <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
              {newsletter.eyebrow}
            </p>
          )}
          <h2
            id="newsletter-title"
            className="mt-2 font-heading text-3xl font-extrabold leading-tight tracking-tight text-brand-blue sm:text-4xl dark:text-foreground"
          >
            {newsletter.title}
          </h2>
          {filled(newsletter.description) && (
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
              {newsletter.description}
            </p>
          )}
          <NewsletterForm
            buttonLabel={newsletter.buttonLabel}
            placeholder={newsletter.placeholder}
            source="footer"
          />
          {hasQuestion && (
            <p className="mt-6 flex flex-wrap items-center gap-x-1.5 text-muted-foreground">
              {filled(newsletter.questionText) && <span>{newsletter.questionText}</span>}
              <SmartLink
                href={newsletter.questionUrl}
                className="group/question inline-flex items-center gap-1.5 font-bold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent dark:text-foreground"
              >
                <span className="border-b-2 border-brand-green">{newsletter.questionLabel}</span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover/question:translate-x-1"
                />
              </SmartLink>
            </p>
          )}
        </div>
      </Container>
    </section>
  );
}
