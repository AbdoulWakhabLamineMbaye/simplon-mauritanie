import type { RichBlock } from "@/lib/api/types";
import { paragraphs } from "@/lib/content";
import { cn } from "@/lib/utils";

const TEXT = "text-lg leading-8 text-muted-foreground";

/** Texte saisi en paragraphes (séparés par une ligne vide). Jamais de HTML : le texte est affiché tel quel. */
export function Paragraphs({ text, className }: { text: string | undefined; className?: string }) {
  const items = paragraphs(text);
  if (items.length === 0) return null;
  return (
    <div className={cn("space-y-5", className)}>
      {items.map((paragraph, index) => (
        <p key={index} className={cn(TEXT, "whitespace-pre-line")}>
          {paragraph}
        </p>
      ))}
    </div>
  );
}

/** Corps d'un contenu éditorial : paragraphes (avec accroche en gras facultative) et listes à puces. */
export function RichText({ blocks, className }: { blocks: RichBlock[]; className?: string }) {
  if (blocks.length === 0) return null;
  return (
    <div className={cn("space-y-6", className)}>
      {blocks.map((block, index) =>
        block.type === "paragraph" ? (
          <p key={index} className={cn(TEXT, "whitespace-pre-line")}>
            {block.lead && (
              <strong className="font-bold text-primary dark:text-foreground">{block.lead} </strong>
            )}
            {block.text}
          </p>
        ) : (
          <ul key={index} className="space-y-3">
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex} className={cn(TEXT, "flex gap-3")}>
                <span
                  aria-hidden="true"
                  className="mt-3 size-2 shrink-0 rounded-full bg-brand-accent"
                />
                {item}
              </li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}

/** Liste de points (objectifs, compétences, missions…), avec un titre. */
export function BulletList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="text-xl font-bold text-brand-blue dark:text-foreground">{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((item, index) => (
          <li key={index} className="flex gap-3 text-base leading-7 text-muted-foreground">
            <span
              aria-hidden="true"
              className="mt-2.5 size-2 shrink-0 rounded-full bg-brand-green"
            />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
