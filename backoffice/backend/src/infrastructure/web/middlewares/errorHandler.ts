import type { ErrorRequestHandler, RequestHandler } from "express";
import { z, ZodError } from "zod";
import { fr } from "zod/locales";
import { DomainError, type DomainErrorKind } from "../../../domain/errors/DomainError.js";
import { logger } from "../../../utils/logger.js";

/** Erreur de validation rattachée à un champ (`content.2.text` pour un sous-champ de liste). */
export interface FieldError {
  field: string;
  message: string;
}

// Format d'erreur attendu par le frontend : { "error": { "code", "message", "fields"? } } (voir API_CONTRACT.md).
export class HttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(
    status: number,
    code: string,
    message: string,
    readonly fields: readonly FieldError[] = [],
  ) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
  }
}

const DOMAIN_ERROR_STATUS: Record<DomainErrorKind, number> = {
  invalid: 400,
  unauthorized: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  delivery_failed: 502,
};

// Les messages de validation de Zod sont renvoyés à l'utilisateur : ils doivent être en français.
z.config(fr());

// Nom affiché de chaque champ de l'API dans un message de validation.
const FIELD_LABELS: Record<string, string> = {
  subtitle: "sous-titre",
  summary: "résumé",
  excerpt: "chapô",
  tag: "badge",
  icon: "icône",
  categoryId: "catégorie",
  trainingId: "formation",
  intakeId: "rentrée",
  jobOfferId: "offre d'emploi",
  duration: "durée",
  format: "format",
  location: "lieu",
  campus: "centre",
  skills: "compétences",
  careers: "débouchés",
  prerequisites: "prérequis",
  applyUrl: "lien de candidature",
  isFeatured: "mise en avant",
  applicationOpensAt: "ouverture des candidatures",
  applicationClosesAt: "clôture des candidatures",
  startsAt: "date de début",
  endsAt: "date de fin",
  seats: "nombre de places",
  coverImageUrl: "image de couverture",
  linkUrl: "lien",
  linkLabel: "libellé du lien",
  quote: "citation",
  videoUrl: "vidéo",
  websiteUrl: "site web",
  category: "catégorie",
  outlet: "média",
  publishedOn: "date de parution",
  question: "question",
  answer: "réponse",
  scope: "rubrique",
  contractType: "type de contrat",
  deadline: "date limite",
  missions: "missions",
  profile: "profil recherché",
  kind: "type",
  headline: "accroche",
  ctaLabel: "libellé du bouton",
  ctaUrl: "lien du bouton",
  frequency: "fréquence",
  consent: "consentement",
  birthDate: "date de naissance",
  civility: "civilité",
  city: "ville",
  motivation: "motivation",
  cvAttachmentId: "CV",
  coverLetterAttachmentId: "lettre de motivation",
  organization: "structure",
  engagementType: "type d'engagement",
  notes: "notes",
  ids: "sélection",
  title: "titre",
  description: "description",
  imageUrl: "image de mise en avant",
  content: "contenu",
  text: "texte",
  caption: "légende",
  url: "adresse de l'image",
  type: "type",
  status: "statut",
  objectives: "objectifs",
  results: "résultats",
  gallery: "galerie",
  email: "e-mail",
  firstName: "prénom",
  lastName: "nom",
  phone: "téléphone",
  password: "mot de passe",
  role: "rôle",
  isActive: "état du compte",
  token: "lien de réinitialisation",
  fullName: "nom complet",
  position: "poste",
  photoUrl: "photo",
  photos: "photos",
  displayOrder: "ordre d'affichage",
  name: "nom",
  logoUrl: "logo",
  subject: "sujet",
  country: "pays",
  postalCode: "code postal",
  audience: "profil",
  message: "message",
  beneficiaries: "nombre de bénéficiaires",
  womenRate: "taux de femmes",
  insertionRate: "taux d'insertion",
  countries: "nombre de pays",
  supportedYouth: "jeunes accompagnés vers l'emploi",
  pages: "nombre de pages",
  file: "document PDF",
  banner: "image de la carte",
  photo: "photo",
  sections: "onglets",
  blocks: "blocs",
  lead: "début en gras",
  items: "éléments de la liste",
  published: "affichage de la section",
  eyebrow: "petit titre",
  video: "vidéo",
  poster: "image de couverture",
};

const MAX_REPORTED_ISSUES = 3;

// « content.2.text » devient « contenu n° 3 › texte ».
function describePath(path: PropertyKey[]): string {
  if (path.length === 0) return "requête";
  return path
    .map((segment) => (typeof segment === "number" ? `n° ${segment + 1}` : (FIELD_LABELS[String(segment)] ?? String(segment))))
    .join(" › ")
    .replaceAll(" › n°", " n°");
}

/** Champs refusés en clair, pour que le back-office surligne chaque champ fautif avec sa raison. */
function validationFields(error: ZodError): FieldError[] {
  return error.issues.map((issue) => ({
    field: issue.path.map(String).join("."),
    message: issue.message,
  }));
}

/** Message qui nomme chaque champ refusé et la raison, au lieu d'un « données invalides » sans détail. */
function describeValidationError(error: ZodError): string {
  const details = error.issues
    .slice(0, MAX_REPORTED_ISSUES)
    .map((issue) => `${describePath(issue.path)} : ${issue.message}`);
  const others = error.issues.length - details.length;
  if (others > 0) details.push(`et ${others} autre${others > 1 ? "s" : ""} erreur${others > 1 ? "s" : ""}`);
  return `Données invalides — ${details.join(" ; ")}.`;
}

export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(new HttpError(404, "NOT_FOUND", "Cette adresse n'existe pas sur le serveur."));
};

function toHttpError(err: unknown): HttpError {
  if (err instanceof HttpError) return err;

  if (err instanceof DomainError) {
    return new HttpError(DOMAIN_ERROR_STATUS[err.kind], err.code, err.message);
  }

  if (err instanceof ZodError) {
    return new HttpError(400, "INVALID_INPUT", describeValidationError(err), validationFields(err));
  }

  // Erreurs levées par express.json() et express.raw() : JSON mal formé, corps trop volumineux, etc.
  if (typeof err === "object" && err !== null && "type" in err) {
    if (err.type === "entity.parse.failed") {
      return new HttpError(400, "INVALID_JSON", "Le corps de la requête n'est pas un JSON valide.");
    }
    if (err.type === "entity.too.large") {
      return new HttpError(413, "PAYLOAD_TOO_LARGE", "Le fichier ou les données envoyés dépassent la taille autorisée.");
    }
  }

  // Erreurs du pilote MySQL : une table ou une colonne manquante signale une migration non appliquée,
  // une connexion refusée ou perdue une base arrêtée. Le détail technique reste dans les logs.
  if (typeof err === "object" && err !== null && "code" in err && typeof err.code === "string") {
    // Une clé étrangère refusée : l'élément lié (catégorie, formation…) a été supprimé entre-temps.
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return new HttpError(400, "INVALID_REFERENCE", "L'élément lié (catégorie, formation…) n'existe pas ou plus.");
    }
    if (err.code === "ER_NO_SUCH_TABLE" || err.code === "ER_BAD_FIELD_ERROR") {
      return new HttpError(
        503,
        "DATABASE_NOT_MIGRATED",
        "La base de données n'est pas à jour : une migration n'a pas été appliquée (npm run db:migrate).",
      );
    }
    if (["ECONNREFUSED", "ETIMEDOUT", "PROTOCOL_CONNECTION_LOST", "ER_ACCESS_DENIED_ERROR"].includes(err.code)) {
      return new HttpError(503, "DATABASE_UNAVAILABLE", "La base de données est injoignable.");
    }
  }

  return new HttpError(500, "INTERNAL_ERROR", "Le serveur a rencontré une erreur inattendue. Réessayez dans quelques instants.");
}

// Les quatre paramètres sont nécessaires pour qu'Express reconnaisse un middleware d'erreur.
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const httpError = toHttpError(err);

  // Le détail d'une erreur inattendue reste dans les logs, jamais dans la réponse.
  if (httpError.status >= 500) {
    logger.error(`[${req.method} ${req.originalUrl}]`, err);
  }

  res.status(httpError.status).json({
    error: {
      code: httpError.code,
      message: httpError.message,
      ...(httpError.fields.length > 0 ? { fields: httpError.fields } : {}),
    },
  });
};
