import type { Response } from "express";
import type { ExportedFile } from "../../application/shared/export.js";

/**
 * Renvoie un fichier à télécharger. Le nom est encodé selon la RFC 6266 (accents compris) et le fichier n'est
 * gardé par aucun cache : exports et pièces jointes contiennent des données personnelles.
 */
export function sendFile(res: Response, file: ExportedFile): void {
  const asciiName = file.filename.normalize("NFD").replace(/[^\x20-\x7e]/g, "").replace(/["\\]/g, "") || "fichier";
  res.setHeader("Content-Type", file.contentType);
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
  );
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.send(file.content);
}
