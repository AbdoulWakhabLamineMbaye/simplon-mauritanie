import { ChevronDown } from "lucide-react";

import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Faq } from "@/lib/api/types";

/**
 * Une question de FAQ, d'après la maquette : carte arrondie, question en bleu, en-tête rouge quand la
 * réponse est ouverte. À placer dans un `Accordion` (FAQ, Nos solutions et `FaqList`).
 */
export function FaqItem({ faq }: { faq: Faq }) {
  return (
    <AccordionItem
      value={faq.id}
      className="overflow-hidden rounded-xl border-none bg-card shadow-[0_10px_30px_-20px_rgba(0,0,0,0.45)] ring-1 ring-border/60 dark:bg-background"
    >
      <AccordionTrigger className="group/faq gap-4 px-5 py-4 text-left text-base font-bold text-brand-blue transition-colors hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-current data-[state=open]:bg-brand-accent data-[state=open]:text-white dark:text-foreground dark:data-[state=open]:text-white [&>svg]:hidden">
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
  );
}
