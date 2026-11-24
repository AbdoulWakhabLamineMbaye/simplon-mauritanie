import { buildCsv, buildXlsx } from "../../utils/spreadsheet.js";

export const EXPORT_FORMATS = ["csv", "xlsx"] as const;

export type ExportFormat = (typeof EXPORT_FORMATS)[number];

/** Fichier produit par un export, prêt à être renvoyé tel quel par la couche web. */
export interface ExportedFile {
  filename: string;
  contentType: string;
  content: Buffer;
}

const CONTENT_TYPES: Record<ExportFormat, string> = {
  csv: "text/csv; charset=utf-8",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

/** Date lisible en français, en UTC : les fichiers exportés ne dépendent pas du fuseau du serveur. */
export const exportDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "UTC" });

/** Tableau → fichier CSV ou Excel nommé « <base>-AAAA-MM-JJ.<format> ». La première ligne contient les en-têtes. */
export function toSpreadsheet(
  format: ExportFormat,
  base: string,
  sheetName: string,
  rows: string[][],
  now = new Date(),
): ExportedFile {
  return {
    filename: `${base}-${now.toISOString().slice(0, 10)}.${format}`,
    contentType: CONTENT_TYPES[format],
    content: format === "csv" ? buildCsv(rows) : buildXlsx(sheetName, rows),
  };
}
