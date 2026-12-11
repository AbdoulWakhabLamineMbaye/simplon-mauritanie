import { FaqItem } from "@/components/shared/FaqItem";
import { Accordion } from "@/components/ui/accordion";
import type { Faq, FaqScope } from "@/lib/api/types";

/**
 * Questions fréquentes d'une rubrique, en accordéon (une réponse ouverte à la fois), avec le même style
 * que la page FAQ (`FaqItem`).
 */
export function FaqList({ faqs, scope }: { faqs: Faq[]; scope?: FaqScope }) {
  const items = scope ? faqs.filter((faq) => faq.scope === scope) : faqs;
  if (items.length === 0) return null;
  return (
    <Accordion type="single" collapsible className="space-y-4">
      {items.map((faq) => (
        <FaqItem key={faq.id} faq={faq} />
      ))}
    </Accordion>
  );
}
