import {
  ENGAGEMENT_TYPE_LABELS,
  type SubmissionKind,
  type SubmissionValue,
} from "../../../domain/entities/submissions/Submission.js";

/**
 * Libellés des réponses de chaque formulaire, dans l'ordre d'affichage. Ils servent aux exports et sont
 * transmis au back-office (GET /admin/submissions/meta), qui n'a donc pas à les dupliquer.
 */
export const SUBMISSION_FIELDS: Record<SubmissionKind, readonly { key: string; label: string }[]> = {
  contact: [{ key: "message", label: "Message" }],
  training_application: [
    { key: "civility", label: "Civilité" },
    { key: "firstName", label: "Prénom" },
    { key: "lastName", label: "Nom" },
    { key: "birthDate", label: "Date de naissance" },
    { key: "city", label: "Ville" },
    { key: "country", label: "Pays" },
    { key: "currentStatus", label: "Situation actuelle" },
    { key: "educationLevel", label: "Niveau d'études" },
    { key: "school", label: "Établissement" },
    { key: "experience", label: "Expériences" },
    { key: "previousTrainings", label: "Formations suivies" },
    { key: "available", label: "Disponible à temps plein" },
    { key: "constraints", label: "Contraintes" },
    { key: "motivation", label: "Motivation" },
    { key: "project", label: "Projet professionnel" },
    { key: "skills", label: "Compétences" },
    { key: "interests", label: "Domaines d'intérêt" },
  ],
  job_application: [
    { key: "address", label: "Adresse" },
    { key: "motivation", label: "Motivation" },
  ],
  spontaneous_application: [
    { key: "desiredPosition", label: "Poste souhaité" },
    { key: "address", label: "Adresse" },
    { key: "message", label: "Message" },
  ],
  partnership_request: [
    { key: "engagementType", label: "Type d'engagement" },
    { key: "organization", label: "Structure" },
    { key: "firstName", label: "Prénom" },
    { key: "lastName", label: "Nom" },
    { key: "position", label: "Fonction" },
    { key: "sector", label: "Secteur d'activité" },
    { key: "message", label: "Message" },
    { key: "profilesSought", label: "Profils recherchés" },
    { key: "headcount", label: "Nombre de recrutements envisagés" },
    { key: "region", label: "Ville ou région" },
    { key: "newsletterOptIn", label: "Abonnement à la newsletter" },
  ],
};

/** Libellé des valeurs codées (listes de choix des formulaires). */
export const SUBMISSION_VALUE_LABELS: Record<string, Record<string, string>> = {
  civility: { mme: "Madame", m: "Monsieur", other: "Autre" },
  currentStatus: {
    student: "Étudiant·e",
    job_seeker: "Demandeur·se d'emploi",
    employee: "Salarié·e",
    intern: "Stagiaire",
    other: "Autre",
  },
  educationLevel: {
    none: "Sans diplôme",
    bepc: "BEPC",
    bac: "Baccalauréat",
    bac_2: "Bac +2",
    licence: "Licence",
    master: "Master",
    engineer: "Ingénieur",
    doctorate: "Doctorat",
  },
  engagementType: ENGAGEMENT_TYPE_LABELS,
};

/** Valeur lisible d'une réponse : libellé du choix, « Oui » / « Non », liste séparée par des virgules. */
export function formatSubmissionValue(key: string, value: SubmissionValue | undefined): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "boolean") return value ? "Oui" : "Non";
  if (Array.isArray(value)) return value.join(", ");
  const text = String(value);
  return SUBMISSION_VALUE_LABELS[key]?.[text] ?? text;
}
