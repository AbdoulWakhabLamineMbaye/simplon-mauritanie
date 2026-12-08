import { z } from "zod";

// Règles de saisie des formulaires, vérifiées dans le navigateur pour guider la personne. L'API refait toutes
// les vérifications : ces règles ne sont qu'un confort, jamais une protection.

const required = (label: string, max = 200) =>
  z.string().trim().min(1, `${label} est obligatoire.`).max(max);

export const emailField = z
  .string()
  .trim()
  .min(1, "L’e-mail est obligatoire.")
  .email("Cette adresse e-mail n’est pas valide.");

/** Numéro avec indicatif : +222 pour la Mauritanie (8 chiffres commençant par 2, 3 ou 4). */
export const phoneField = z
  .string()
  .trim()
  .min(1, "Le téléphone est obligatoire.")
  .refine(
    (value) => /^(\+|00)\d[\d\s.()-]{6,}$/.test(value),
    "Indiquez le numéro avec son indicatif, par exemple +222 36 12 34 56.",
  );

export const consentField = z
  .boolean()
  .refine((value) => value, "Votre accord est nécessaire pour envoyer ce formulaire.");

/** Formulaire de contact du site : prénom et nom séparés (réunis en `fullName` pour l'API), indicatif pays. */
export const contactSchema = z.object({
  firstName: required("Le prénom", 60),
  lastName: required("Le nom", 60),
  email: emailField,
  dialCode: z.string(),
  phone: z
    .string()
    .trim()
    .max(20)
    .regex(
      /^[\d\s.-]*$/,
      "Le numéro ne peut contenir que des chiffres, des espaces, des points ou des tirets.",
    ),
  subject: required("Le sujet", 120),
  message: required("Le message", 5000),
  consent: consentField,
  website: z.string(),
});

export type ContactValues = z.infer<typeof contactSchema>;

export const CIVILITIES = [
  { value: "mme", label: "Madame" },
  { value: "m", label: "Monsieur" },
  { value: "other", label: "Autre" },
] as const;

export const CURRENT_STATUSES = [
  { value: "student", label: "Étudiant·e" },
  { value: "job_seeker", label: "Demandeur·se d’emploi" },
  { value: "employee", label: "Salarié·e" },
  { value: "intern", label: "Stagiaire" },
  { value: "other", label: "Autre" },
] as const;

export const EDUCATION_LEVELS = [
  { value: "none", label: "Sans diplôme" },
  { value: "bepc", label: "BEPC" },
  { value: "bac", label: "Baccalauréat" },
  { value: "bac_2", label: "Bac +2" },
  { value: "licence", label: "Licence" },
  { value: "master", label: "Master" },
  { value: "engineer", label: "Ingénieur" },
  { value: "doctorate", label: "Doctorat" },
] as const;

/**
 * Types d'engagement de la demande de partenariat. `label` / `description` : la carte à choisir ;
 * `title` / `intro` : l'en-tête du formulaire une fois l'engagement choisi ; `step` : nom de la dernière
 * étape (maquette : « Création de Fabrique », étape « Fabrique »).
 */
export const ENGAGEMENT_TYPES = [
  {
    value: "recruitment",
    label: "Recruter un talent Simplonien",
    description: "Intégrez nos alumni formés aux métiers du numérique.",
    title: "Recrutement de talents",
    intro: "Trouvez les profils numériques dont votre structure a besoin.",
    step: "Recrutement",
  },
  {
    value: "pedagogical",
    label: "Partenaire pédagogique",
    description: "Co-construisez des parcours avec notre équipe.",
    title: "Partenariat pédagogique",
    intro: "Construisez avec nous des parcours ancrés dans la réalité des métiers.",
    step: "Pédagogie",
  },
  {
    value: "funding",
    label: "Financer des programmes",
    description: "Soutenez des initiatives à fort impact social.",
    title: "Financement de programmes",
    intro: "Soutenez des formations et des projets tech à fort impact social.",
    step: "Financement",
  },
  {
    value: "fabrique",
    label: "Créer une fabrique",
    description: "Implantez une fabrique numérique dans votre territoire.",
    title: "Création de Fabrique",
    intro: "Développez votre propre écosystème de formation avec l’expertise Simplon.",
    step: "Fabrique",
  },
  {
    value: "other",
    label: "Autre",
    description: "Une autre idée de collaboration ? Parlons-en.",
    title: "Autre collaboration",
    intro: "Présentez-nous votre idée : nous l’étudions avec attention.",
    step: "Projet",
  },
] as const;

const values = <T extends readonly { value: string }[]>(options: T) =>
  options.map((option) => option.value) as [T[number]["value"], ...T[number]["value"][]];

export const trainingApplicationSchema = z.object({
  target: z.string().min(1, "Choisissez la rentrée ou la formation visée."),
  civility: z.enum(values(CIVILITIES), { message: "Choisissez une civilité." }),
  firstName: required("Le prénom", 100),
  lastName: required("Le nom", 100),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "La date de naissance est obligatoire."),
  email: emailField,
  phone: phoneField,
  city: required("La ville", 100),
  country: required("Le pays", 100),
  currentStatus: z.enum(values(CURRENT_STATUSES), { message: "Indiquez votre situation." }),
  educationLevel: z.enum(values(EDUCATION_LEVELS), { message: "Indiquez votre niveau d’études." }),
  school: z.string().trim().max(200),
  experience: z.string().trim().max(2000),
  previousTrainings: z.string().trim().max(2000),
  available: z.enum(["yes", "no"], { message: "Indiquez votre disponibilité." }),
  constraints: z.string().trim().max(1000),
  motivation: required("La motivation", 3000),
  project: z.string().trim().max(3000),
  skills: z.string().trim().max(1000),
  consent: consentField,
  website: z.string(),
});

export type TrainingApplicationValues = z.infer<typeof trainingApplicationSchema>;

export const partnershipSchema = z.object({
  engagementType: z.enum(values(ENGAGEMENT_TYPES), { message: "Choisissez un type d’engagement." }),
  organization: required("Le nom de la structure", 160),
  firstName: required("Le prénom", 100),
  lastName: required("Le nom", 100),
  position: z.string().trim().max(120),
  email: emailField,
  phone: phoneField,
  sector: z.string().trim().max(120),
  message: required("Le message", 5000),
  profilesSought: z.string().trim().max(1000),
  headcount: z.string().trim().regex(/^\d*$/, "Indiquez un nombre."),
  region: z.string().trim().max(120),
  newsletterOptIn: z.boolean(),
  consent: consentField,
  website: z.string(),
});

export type PartnershipValues = z.infer<typeof partnershipSchema>;

/** Candidature à une offre d’emploi (CV joint à part). */
export const applicantSchema = z.object({
  fullName: required("Le nom complet", 120),
  email: emailField,
  phone: phoneField,
  address: z.string().trim().max(300),
  message: z.string().trim().max(5000),
  consent: consentField,
  website: z.string(),
});

export type ApplicantValues = z.infer<typeof applicantSchema>;

/** Candidature spontanée (maquette) : coordonnées complètes, adresse comprise ; CV joint à part. */
export const spontaneousApplicationSchema = z.object({
  fullName: required("Le nom complet", 120),
  email: emailField,
  phone: phoneField,
  address: required("L’adresse", 300),
  desiredPosition: z.string().trim().max(160),
  consent: consentField,
  website: z.string(),
});

export type SpontaneousApplicationValues = z.infer<typeof spontaneousApplicationSchema>;
