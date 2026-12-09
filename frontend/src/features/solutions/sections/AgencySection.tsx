import { CircleCheck } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CtaButton } from "@/components/shared/SmartLink";
import { filled, type Card, type Cta, type Heading } from "@/lib/content";

import { SOLUTIONS_TITLE } from "../style";
import { ShowcasePhoto } from "./ShowcasePhoto";

export type AgencyContent = Heading &
  Cta & {
    imageUrl?: string | undefined;
    logoUrl?: string | undefined;
    logoCaption?: string | undefined;
    items?: Card[];
  };

/**
 * Service de la liste cochée. S'il a un texte, une info-bulle le montre au survol ou au focus clavier (le
 * titre est alors focalisable et décrit par l'info-bulle, lue par les lecteurs d'écran). Conforme à WCAG 1.4.13 :
 * Échap la masque, et on peut passer la souris dessus sans qu'elle disparaisse.
 */
function ServiceItem({ item, id }: { item: Card; id: string }) {
  // Échap masque l'info-bulle ; elle revient au prochain survol ou focus.
  const [dismissed, setDismissed] = useState(false);
  // Écoute sur toute la page : au survol, le focus n'est pas sur le service, et Échap doit quand même
  // fermer la bulle (WCAG 1.4.13).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDismissed(true);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
  const check = (
    <CircleCheck aria-hidden="true" className="size-5 shrink-0 fill-brand-accent text-white" />
  );
  if (!filled(item.text)) {
    return (
      <li className="flex items-center gap-2.5 font-semibold text-primary dark:text-foreground">
        {check}
        {item.title}
      </li>
    );
  }
  return (
    <li
      className="group/service relative flex items-center gap-2.5 font-semibold text-primary dark:text-foreground"
      onMouseEnter={() => setDismissed(false)}
      onFocus={() => setDismissed(false)}
    >
      {check}
      <span
        tabIndex={0}
        aria-describedby={id}
        className="rounded transition-colors group-hover/service:text-brand-accent focus-visible:text-brand-accent focus-visible:outline-none"
      >
        {item.title}
      </span>
      <span
        id={id}
        role="tooltip"
        hidden={dismissed}
        // `invisible` hors survol : la bulle cachée ne capte pas la souris ; `after:` comble l'écart avec le
        // service, pour pouvoir passer la souris sur la bulle sans qu'elle disparaisse.
        className="invisible absolute bottom-full left-1/2 z-20 mb-3 w-64 -translate-x-1/2 translate-y-1 rounded-2xl bg-gradient-to-br from-brand-accent to-brand-accent-strong px-4 py-3 text-center text-sm font-medium leading-6 text-white opacity-0 shadow-[0_18px_40px_-16px_rgba(228,0,70,0.6)] transition duration-200 after:absolute after:inset-x-0 after:top-full after:h-3 group-focus-within/service:visible group-focus-within/service:translate-y-0 group-focus-within/service:opacity-100 group-hover/service:visible group-hover/service:translate-y-0 group-hover/service:opacity-100 motion-reduce:transition-none"
      >
        {item.text}
        {/* Pointe de la bulle, vers le service. */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-full -mt-1.5 size-3 -translate-x-1/2 rotate-45 bg-brand-accent-strong"
        />
      </span>
    </li>
  );
}

/**
 * Nos solutions › Simplon Solutions (section « services ») : photo et vignette du logo à gauche ; à droite le
 * texte, la liste cochée des services sur deux colonnes (description en info-bulle au survol), et le bouton
 * (site externe : nouvel onglet).
 */
export function AgencySection({ agency }: { agency: AgencyContent | undefined }) {
  const id = useId();
  if (!agency || !filled(agency.title)) return null;
  const items = (agency.items ?? []).filter((item) => filled(item.title));

  return (
    <Section labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      <div className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <ShowcasePhoto
          imageUrl={agency.imageUrl}
          logoUrl={agency.logoUrl}
          logoAlt={agency.eyebrow || agency.title}
          caption={agency.logoCaption}
          className="mx-auto w-full max-w-md lg:max-w-none"
        />
        <div>
          <SectionHeading
            heading={agency}
            id={`${id}-titre`}
            variant="display"
            titleClassName={SOLUTIONS_TITLE}
          />
          {items.length > 0 && (
            <ul className="mt-7 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {items.map((item, index) => (
                <ServiceItem
                  key={`${item.title}-${index}`}
                  item={item}
                  id={`${id}-service-${index}`}
                />
              ))}
            </ul>
          )}
          <CtaButton
            label={agency.ctaLabel}
            href={agency.ctaUrl}
            className="mt-8 rounded-full px-7"
          />
        </div>
      </div>
    </Section>
  );
}
