export const MAX_RICH_BLOCKS = 20;
export const MAX_RICH_LIST_ITEMS = 12;

/** Bloc de texte d'une page éditoriale : un paragraphe, avec une accroche en gras facultative, ou une liste à puces. */
export type RichBlock = { type: "paragraph"; lead: string; text: string } | { type: "list"; items: string[] };
