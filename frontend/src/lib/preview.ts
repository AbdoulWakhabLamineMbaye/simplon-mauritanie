/**
 * Protocole d'aperçu de section : le back-office (éditeur de sections) envoie la saisie en cours
 * à la route `/apercu-section` du site, qui la rend avec les vrais composants du site, sans publier.
 * Le message ne contient que ce que l'admin a saisi dans son navigateur ; la page d'aperçu ne va
 * chercher aucun contenu non publié côté serveur.
 */
export const SECTION_PREVIEW_MESSAGE = "smr-section-preview";

export interface SectionPreviewMessage {
  type: typeof SECTION_PREVIEW_MESSAGE;
  page: string;
  section: string;
  content: Record<string, unknown>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Forme minimale acceptée d'un message d'aperçu ; tout le reste est ignoré. */
export function isSectionPreviewMessage(value: unknown): value is SectionPreviewMessage {
  if (!isRecord(value)) return false;
  return (
    value["type"] === SECTION_PREVIEW_MESSAGE &&
    typeof value["page"] === "string" &&
    value["page"].trim() !== "" &&
    typeof value["section"] === "string" &&
    value["section"].trim() !== "" &&
    isRecord(value["content"])
  );
}

/**
 * Origine autorisée à envoyer des messages d'aperçu : `VITE_BACKOFFICE_URL` quand elle est
 * configurée, sinon le port de développement du back-office.
 */
export function isAllowedPreviewOrigin(origin: string, configured: string | undefined): boolean {
  const allowed = configured?.trim().replace(/\/+$/, "");
  if (allowed) return origin === allowed;
  return origin === "http://localhost:5174" || origin === "http://127.0.0.1:5174";
}
