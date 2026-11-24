/** Taille maximale d'une pièce jointe envoyée depuis un formulaire public (CV, lettre de motivation). */
export const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024;

export const MAX_ATTACHMENT_NAME_LENGTH = 120;

/**
 * Pièce jointe d'une candidature. Contrairement aux images du site, elle contient des données personnelles :
 * elle est enregistrée hors du dossier public et ne se télécharge que depuis le back-office.
 * Elle est d'abord envoyée seule, puis rattachée à la demande lors de son envoi (`submissionId`).
 */
export interface Attachment {
  id: string;
  /** Nom d'origine, nettoyé : il ne sert qu'à nommer le fichier téléchargé. */
  fileName: string;
  sizeBytes: number;
  submissionId: string | null;
  createdAt: Date;
}

/** Nom de fichier sûr : sans chemin, sans caractère de contrôle ni guillemet, terminé par « .pdf ». */
export function sanitizeAttachmentName(raw: string | undefined): string {
  const base = (raw ?? "")
    .split(/[\\/]/)
    .pop()!
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^\w .()-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.pdf$/i, "")
    .slice(0, MAX_ATTACHMENT_NAME_LENGTH - 4);
  return `${base || "document"}.pdf`;
}
