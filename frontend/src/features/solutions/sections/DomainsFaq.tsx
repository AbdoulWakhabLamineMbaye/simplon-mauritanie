import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useId, useState } from "react";

import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Faq } from "@/lib/api/types";
import { filled, type Heading } from "@/lib/content";
import { cn } from "@/lib/utils";

import { SOLUTIONS_TITLE } from "../style";

/** Questions par page. */
const PER_PAGE = 5;

/**
 * Nos solutions › « Nos domaines de formation » : titre centré souligné de rouge, puis les questions
 * « Nos solutions » de la FAQ en accordéon (une ouverte à la fois, en rouge), cinq par page.
 */
export function DomainsFaq({ heading, faqs }: { heading: Heading | undefined; faqs: Faq[] }) {
  const id = useId();
  const items = faqs.filter((faq) => faq.scope === "solutions");
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState("");
  if (!heading || !filled(heading.title) || items.length === 0) return null;

  const pages = Math.ceil(items.length / PER_PAGE);
  const visible = items.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
  const goTo = (next: number) => {
    setPage(Math.min(Math.max(next, 0), pages - 1));
    setOpen("");
  };

  return (
    <Section labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      <SectionHeading
        heading={heading}
        id={`${id}-titre`}
        align="center"
        variant="display"
        titleClassName={cn(
          SOLUTIONS_TITLE,
          "after:mx-auto after:mt-3 after:block after:h-1 after:w-14 after:rounded-full after:bg-brand-accent",
        )}
      />

      <Accordion
        type="single"
        collapsible
        value={open}
        onValueChange={setOpen}
        className="mx-auto mt-10 max-w-3xl space-y-4"
      >
        {visible.map((faq) => (
          <AccordionItem
            key={faq.id}
            value={faq.id}
            className="overflow-hidden rounded-xl border-none bg-card shadow-[0_10px_30px_-20px_rgba(0,0,0,0.45)] ring-1 ring-border/60 dark:bg-background"
          >
            <AccordionTrigger className="group/faq gap-4 px-5 py-4 text-left text-base font-bold text-primary transition-colors hover:no-underline data-[state=open]:bg-brand-accent data-[state=open]:text-white dark:text-foreground dark:data-[state=open]:text-white [&>svg]:hidden">
              {faq.question}
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-accent-soft text-brand-accent transition group-data-[state=open]/faq:rotate-180 group-data-[state=open]/faq:bg-white"
              >
                <ChevronDown className="size-4" />
              </span>
            </AccordionTrigger>
            <AccordionContent className="whitespace-pre-line px-5 pb-4 pt-3 text-sm leading-6 text-muted-foreground">
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {pages > 1 && (
        <nav
          aria-label="Pages des questions"
          className="mt-6 flex items-center justify-center gap-3 text-xs text-muted-foreground"
        >
          {/* Annoncé par les lecteurs d'écran à chaque changement de page. */}
          <span role="status">
            Page {page + 1} sur {pages}
          </span>
          <PageButton
            label="Questions précédentes"
            disabled={page === 0}
            onClick={() => goTo(page - 1)}
          >
            <ChevronLeft className="size-4" />
          </PageButton>
          <span className="flex gap-1.5" aria-hidden="true">
            {Array.from({ length: pages }, (_, index) => (
              <span
                key={index}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  index === page ? "w-5 bg-brand-accent" : "w-1.5 bg-border",
                )}
              />
            ))}
          </span>
          <PageButton
            label="Questions suivantes"
            disabled={page === pages - 1}
            onClick={() => goTo(page + 1)}
          >
            <ChevronRight className="size-4" />
          </PageButton>
        </nav>
      )}
    </Section>
  );
}

function PageButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      // `aria-disabled` plutôt que `disabled` : le bouton garde le focus en bout de liste.
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
      className="flex size-8 items-center justify-center rounded-full bg-card text-primary shadow-sm ring-1 ring-border transition hover:bg-brand-accent hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent aria-disabled:pointer-events-none aria-disabled:opacity-40 dark:text-foreground"
    >
      {children}
    </button>
  );
}
