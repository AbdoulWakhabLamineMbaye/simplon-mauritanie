import { z } from "zod";
import { MAX_RICH_LIST_ITEMS } from "../../../../domain/entities/shared/RichBlock.js";

export const richBlockSchema = z.discriminatedUnion("type", [
  // Un paragraphe peut n'avoir qu'une accroche (un intertitre) ou qu'un texte, mais pas aucun des deux.
  z
    .strictObject({
      type: z.literal("paragraph"),
      lead: z.string().trim().max(300).default(""),
      text: z.string().trim().max(5000),
    })
    .refine((paragraph) => paragraph.lead !== "" || paragraph.text !== ""),
  z.strictObject({
    type: z.literal("list"),
    items: z.array(z.string().trim().min(1).max(500)).min(1).max(MAX_RICH_LIST_ITEMS),
  }),
]);
