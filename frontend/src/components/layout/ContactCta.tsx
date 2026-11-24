import { Container } from "@/components/shared/layout";
import { CtaButton } from "@/components/shared/SmartLink";
import { filled } from "@/lib/content";
import { useSiteSettings } from "@/lib/site-settings";

/** Bandeau « Contactez-nous » en bas des pages intérieures (Paramètres › Bandeau « Contactez-nous »). */
export function ContactCta() {
  const { contactCta } = useSiteSettings();
  if (!filled(contactCta.title)) return null;
  return (
    <section className="bg-background py-16">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-primary px-8 py-14 text-primary-foreground sm:px-14 dark:bg-card">
          {filled(contactCta.imageUrl) && (
            <img
              src={contactCta.imageUrl}
              alt=""
              className="absolute inset-0 -z-20 size-full animate-[cta-zoom_14s_ease-in-out_infinite_alternate] object-cover opacity-30"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute -bottom-20 -right-20 -z-10 size-72 rounded-full bg-brand-accent/40 blur-3xl"
          />
          <div className="max-w-2xl">
            {filled(contactCta.eyebrow) && (
              <p className="text-xs font-bold uppercase tracking-wider text-brand-green">
                {contactCta.eyebrow}
              </p>
            )}
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">{contactCta.title}</h2>
            {filled(contactCta.description) && (
              <p className="mt-4 text-lg leading-8 text-primary-foreground/75">
                {contactCta.description}
              </p>
            )}
            <CtaButton
              label={contactCta.ctaLabel}
              href={contactCta.ctaUrl}
              variant="light"
              className="mt-8"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
