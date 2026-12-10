import type { ReactNode } from "react";

/** Bloc titré du détail d'un projet (maquette : titre en gras, contenu juste dessous). */
export function DetailBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-xl font-bold text-brand-blue dark:text-foreground">{title}</h2>
      {children}
    </section>
  );
}

/** Objectifs ou résultats : une ligne par élément, avec un point rouge (un seul élément : un paragraphe). */
export function ItemList({ items }: { items: string[] }) {
  if (items.length === 1) return <p className="leading-7 text-muted-foreground">{items[0]}</p>;
  return (
    <ul className="space-y-2">
      {items.map((item, index) => (
        <li key={index} className="flex gap-3 leading-7 text-muted-foreground">
          <span
            aria-hidden="true"
            className="mt-2.5 size-2 shrink-0 rounded-full bg-brand-accent"
          />
          {item}
        </li>
      ))}
    </ul>
  );
}
