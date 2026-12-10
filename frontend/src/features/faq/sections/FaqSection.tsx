import { useId } from "react";

import { EmptyState } from "@/components/shared/blocks";
import { FaqItem } from "@/components/shared/FaqItem";
import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Accordion } from "@/components/ui/accordion";
import type { Faq, FaqScope } from "@/lib/api/types";
import { filled, type Heading } from "@/lib/content";

/** Ordre des rubriques : les questions générales d'abord, puis celles de chaque page. */
const SCOPE_ORDER: readonly FaqScope[] = [
  "general",
  "trainings",
  "intakes",
  "solutions",
  "partnerships",
];

/**
 * FAQ › « Questions » : titre centré et texte (Pages › FAQ), puis toutes les questions publiées sur deux
 * colonnes, la première ouverte. Un seul accordéon pour les deux colonnes : une réponse ouverte à la fois.
 */
export function FaqSection({ heading, faqs }: { heading: Heading | undefined; faqs: Faq[] }) {
  const id = useId();
  // `sort` est stable : dans une rubrique, l'ordre choisi dans le back-office est gardé.
  const ordered = [...faqs].sort(
    (a, b) => SCOPE_ORDER.indexOf(a.scope) - SCOPE_ORDER.indexOf(b.scope),
  );
  const half = Math.ceil(ordered.length / 2);
  const columns = [ordered.slice(0, half), ordered.slice(half)].filter((column) => column.length);

  return (
    <Section labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      <SectionHeading
        heading={{
          title: filled(heading?.title) ? heading.title : "Questions fréquentes",
          description: heading?.description,
        }}
        id={`${id}-titre`}
        align="center"
        variant="display"
        titleClassName="text-3xl sm:text-4xl lg:text-[2.75rem]"
      />
      <div className="mt-10">
        {ordered.length > 0 ? (
          <Accordion
            type="single"
            collapsible
            defaultValue={ordered[0]!.id}
            className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6"
          >
            {columns.map((column) => (
              <div key={column[0]!.id} className="space-y-4">
                {column.map((faq) => (
                  <FaqItem key={faq.id} faq={faq} />
                ))}
              </div>
            ))}
          </Accordion>
        ) : (
          <EmptyState
            title="Aucune question publiée pour le moment"
            text="Une question ? Écrivez-nous depuis la page Contact."
          />
        )}
      </div>
    </Section>
  );
}
