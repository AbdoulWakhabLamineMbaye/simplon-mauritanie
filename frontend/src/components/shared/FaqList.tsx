import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Faq, FaqScope } from "@/lib/api/types";

/** Questions fréquentes d'une rubrique, en accordéon (une réponse ouverte à la fois). */
export function FaqList({ faqs, scope }: { faqs: Faq[]; scope?: FaqScope }) {
  const items = scope ? faqs.filter((faq) => faq.scope === scope) : faqs;
  if (items.length === 0) return null;
  return (
    <Accordion
      type="single"
      collapsible
      className="divide-y divide-border rounded-3xl border border-border bg-card"
    >
      {items.map((faq) => (
        <AccordionItem key={faq.id} value={faq.id} className="border-none px-6">
          <AccordionTrigger className="py-5 text-left text-base font-bold text-primary hover:no-underline dark:text-foreground">
            {faq.question}
          </AccordionTrigger>
          <AccordionContent className="whitespace-pre-line pb-5 text-base leading-7 text-muted-foreground">
            {faq.answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
