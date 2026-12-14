import {
  Briefcase,
  CalendarRange,
  FolderKanban,
  GraduationCap,
  Handshake,
  HelpCircle,
  Images,
  Megaphone,
  MessageSquareQuote,
  Newspaper,
  ScrollText,
  type LucideIcon,
} from "lucide-react";

import type { Permission } from "@/lib/api/types";
import type { FormField } from "@/lib/fields";

/**
 * Collections publiables gérées dans le back-office, décrites une fois : l'éditeur générique (liste et
 * formulaire) en déduit ses écrans. Ajouter une collection côté API = ajouter une entrée ici.
 */
export interface CollectionDefinition {
  /** Segment d'adresse dans le back-office (/contenus/<key>) et dans l'API (/admin/<path>). */
  key: string;
  path: string;
  /** Clés des réponses de l'API : `{ trainings: [...] }`, `{ training: {...} }`. */
  one: string;
  many: string;
  label: string;
  singular: string;
  /** Article du nom au singulier, pour les messages : « une formation », « un projet ». */
  article: "un" | "une";
  description: string;
  Icon: LucideIcon;
  editPermission: Permission;
  deletePermission: Permission;
  /** Champ affiché comme titre dans la liste. */
  titleField: string;
  /** Champs affichés en colonnes supplémentaires de la liste. */
  columns: { field: string; label: string; format?: "date" | "datetime" | "boolean" | "option" }[];
  fields: FormField[];
  /** Adresse de l'élément sur le site vitrine, s'il a sa propre page. */
  sitePath?: (item: Record<string, unknown>) => string;
}

const ORDER: FormField = {
  name: "displayOrder",
  label: "Ordre d'affichage",
  type: "number",
  min: 0,
  max: 10_000,
  required: true,
  help: "Le plus petit apparaît en premier.",
};

const FEATURED: FormField = {
  name: "isFeatured",
  label: "Mettre en avant sur la page d'accueil",
  type: "boolean",
};

export const TRAINING_FORMATS = [
  { value: "onsite", label: "Présentiel" },
  { value: "hybrid", label: "Hybride" },
  { value: "online", label: "À distance" },
] as const;

export const PARTNER_CATEGORIES = [
  { value: "recruiter", label: "Recruteur" },
  { value: "pedagogical", label: "Pédagogique" },
  { value: "social_impact", label: "Impact social" },
  { value: "funder", label: "Financeur" },
  { value: "institutional", label: "Institutionnel" },
] as const;

export const FAQ_SCOPES = [
  { value: "general", label: "Générale (page FAQ)" },
  { value: "trainings", label: "Formations" },
  { value: "intakes", label: "Rentrées" },
  { value: "solutions", label: "Nos solutions" },
  { value: "partnerships", label: "Partenariats" },
] as const;

export const CONTRACT_TYPES = [
  { value: "cdi", label: "CDI" },
  { value: "cdd", label: "CDD" },
  { value: "internship", label: "Stage" },
  { value: "freelance", label: "Prestation" },
  { value: "volunteer", label: "Volontariat" },
] as const;

export const PROMOTION_KINDS = [
  { value: "popup", label: "Pop-up d'accueil" },
  { value: "slide", label: "Diapositive du diaporama" },
] as const;

export const PROMOTION_FREQUENCIES = [
  { value: "session", label: "Une fois par visite" },
  { value: "daily", label: "Une fois par jour" },
  { value: "once", label: "Une seule fois" },
  { value: "always", label: "À chaque chargement" },
] as const;

const editorial = { editPermission: "content.edit", deletePermission: "content.delete" } as const;

export const COLLECTIONS: CollectionDefinition[] = [
  {
    key: "formations",
    path: "trainings",
    one: "training",
    many: "trainings",
    label: "Formations",
    singular: "formation",
    article: "une",
    description: "Catalogue des formations, avec leur page de détail.",
    Icon: GraduationCap,
    ...editorial,
    titleField: "title",
    columns: [
      { field: "duration", label: "Durée" },
      { field: "isFeatured", label: "À la une", format: "boolean" },
    ],
    sitePath: (item) => `/formations/${String(item["slug"])}`,
    fields: [
      { name: "title", label: "Titre", type: "text", required: true, max: 180 },
      {
        name: "categoryId",
        label: "Catégorie",
        type: "reference",
        source: "trainingCategories",
        required: true,
      },
      {
        name: "tag",
        label: "Badge",
        type: "text",
        max: 60,
        required: true,
        help: "« Certifiante », « Gratuite »…",
      },
      {
        name: "summary",
        label: "Résumé (carte)",
        type: "textarea",
        max: 600,
        rows: 3,
        required: true,
      },
      { name: "content", label: "Présentation détaillée", type: "richtext", required: true },
      { name: "icon", label: "Icône", type: "icon" },
      { name: "imageUrl", label: "Image", type: "image" },
      {
        name: "duration",
        label: "Durée",
        type: "text",
        max: 80,
        required: true,
        help: "« 7 mois », « 12 semaines »…",
      },
      {
        name: "format",
        label: "Format",
        type: "select",
        options: TRAINING_FORMATS,
        required: true,
      },
      { name: "location", label: "Lieu", type: "text", max: 160, required: true },
      { name: "skills", label: "Compétences visées", type: "strings", max: 15 },
      { name: "careers", label: "Débouchés", type: "strings", max: 15 },
      { name: "prerequisites", label: "Prérequis", type: "strings", max: 15 },
      {
        name: "applyUrl",
        label: "Lien de candidature externe",
        type: "url",
        help: "Vide : le formulaire du site est utilisé.",
      },
      FEATURED,
      ORDER,
    ],
  },
  {
    key: "rentrees",
    path: "intakes",
    one: "intake",
    many: "intakes",
    label: "Rentrées",
    singular: "rentrée",
    article: "une",
    description:
      "Sessions qui recrutent : la phase (à venir, ouverte, fermée) se déduit des dates.",
    Icon: CalendarRange,
    ...editorial,
    titleField: "title",
    columns: [
      { field: "applicationOpensAt", label: "Ouverture", format: "datetime" },
      { field: "applicationClosesAt", label: "Clôture", format: "datetime" },
    ],
    fields: [
      { name: "title", label: "Titre", type: "text", required: true, max: 180 },
      { name: "trainingId", label: "Formation concernée", type: "reference", source: "trainings" },
      { name: "description", label: "Description", type: "textarea", max: 2000, required: true },
      { name: "imageUrl", label: "Image", type: "image" },
      { name: "campus", label: "Centre", type: "text", max: 160, required: true },
      { name: "duration", label: "Durée", type: "text", max: 80, required: true },
      {
        name: "applicationOpensAt",
        label: "Ouverture des candidatures",
        type: "datetime",
        required: true,
      },
      {
        name: "applicationClosesAt",
        label: "Clôture des candidatures",
        type: "datetime",
        required: true,
      },
      { name: "startsAt", label: "Début de la formation", type: "datetime", required: true },
      { name: "seats", label: "Nombre de places", type: "number", min: 1, max: 10_000 },
      {
        name: "applyUrl",
        label: "Lien de candidature externe",
        type: "url",
        help: "Vide : le formulaire du site est utilisé.",
      },
      ORDER,
    ],
  },
  {
    key: "projets",
    path: "projects",
    one: "project",
    many: "projects",
    label: "Projets",
    singular: "projet",
    article: "un",
    description: "Programmes menés avec les partenaires.",
    Icon: FolderKanban,
    ...editorial,
    titleField: "title",
    columns: [
      { field: "period", label: "Période" },
      { field: "isFeatured", label: "À la une", format: "boolean" },
    ],
    sitePath: (item) => `/projets/${String(item["slug"])}`,
    fields: [
      { name: "title", label: "Titre", type: "text", required: true, max: 180 },
      {
        name: "summary",
        label: "Résumé (carte)",
        type: "textarea",
        max: 600,
        rows: 3,
        required: true,
      },
      {
        name: "description",
        label: "Présentation",
        type: "textarea",
        max: 10_000,
        rows: 8,
        required: true,
        help: "Paragraphes séparés par une ligne vide.",
      },
      { name: "objectives", label: "Objectifs", type: "strings", max: 15, required: true },
      { name: "results", label: "Résultats", type: "strings", max: 15 },
      { name: "imageUrl", label: "Image principale", type: "image" },
      { name: "gallery", label: "Galerie", type: "images", max: 12 },
      {
        name: "partnerNames",
        label: "Partenaires et financeurs",
        type: "text",
        max: 300,
        required: true,
      },
      {
        name: "period",
        label: "Période",
        type: "text",
        max: 60,
        required: true,
        help: "« 2025 – 2026 »",
      },
      { name: "location", label: "Lieu", type: "text", max: 160, required: true },
      FEATURED,
      ORDER,
    ],
  },
  {
    key: "actualites",
    path: "articles",
    one: "article",
    many: "articles",
    label: "Actualités",
    singular: "actualité",
    article: "une",
    description: "Articles du blog : événements, annonces, cérémonies.",
    Icon: Newspaper,
    ...editorial,
    titleField: "title",
    columns: [
      { field: "category", label: "Rubrique" },
      { field: "publishedAt", label: "Publiée le", format: "date" },
    ],
    sitePath: (item) => `/actualites/${String(item["slug"])}`,
    fields: [
      { name: "title", label: "Titre", type: "text", required: true, max: 180 },
      { name: "subtitle", label: "Sous-titre", type: "text", max: 240 },
      {
        name: "excerpt",
        label: "Chapô (carte et partage)",
        type: "textarea",
        max: 600,
        rows: 3,
        required: true,
      },
      { name: "content", label: "Corps de l'article", type: "richtext", required: true },
      { name: "coverImageUrl", label: "Image de couverture", type: "image" },
      { name: "gallery", label: "Galerie", type: "images", max: 12 },
      {
        name: "category",
        label: "Rubrique",
        type: "text",
        max: 60,
        required: true,
        help: "Sert de filtre sur la page Actualités : écrivez-la toujours de la même façon (« Événement », « Partenariat »…).",
      },
      { name: "linkUrl", label: "Lien « Voir plus »", type: "url" },
      { name: "linkLabel", label: "Libellé du lien", type: "text", max: 60 },
    ],
  },
  {
    key: "temoignages",
    path: "testimonials",
    one: "testimonial",
    many: "testimonials",
    label: "Témoignages",
    singular: "témoignage",
    article: "un",
    description: "Paroles d'apprenant·es, d'alumni et de partenaires.",
    Icon: MessageSquareQuote,
    ...editorial,
    titleField: "fullName",
    columns: [{ field: "position", label: "Fonction" }],
    fields: [
      { name: "fullName", label: "Nom complet", type: "text", required: true, max: 120 },
      { name: "position", label: "Fonction ou promotion", type: "text", max: 160, required: true },
      { name: "quote", label: "Témoignage", type: "textarea", required: true, max: 1500 },
      { name: "photoUrl", label: "Photo", type: "image" },
      { name: "videoUrl", label: "Vidéo", type: "video" },
      ORDER,
    ],
  },
  {
    key: "partenaires",
    path: "partners",
    one: "partner",
    many: "partners",
    label: "Partenaires",
    singular: "partenaire",
    article: "un",
    description: "Logos de la page Partenariats et du bandeau de l'accueil.",
    Icon: Handshake,
    ...editorial,
    titleField: "name",
    columns: [
      { field: "category", label: "Famille", format: "option" },
      { field: "isFeatured", label: "Accueil", format: "boolean" },
    ],
    fields: [
      { name: "name", label: "Nom", type: "text", required: true, max: 160 },
      { name: "logoUrl", label: "Logo", type: "image" },
      { name: "websiteUrl", label: "Site web", type: "url" },
      {
        name: "category",
        label: "Famille",
        type: "select",
        options: PARTNER_CATEGORIES,
        required: true,
      },
      { name: "description", label: "Description", type: "textarea", max: 600, rows: 3 },
      FEATURED,
      ORDER,
    ],
  },
  {
    key: "galerie",
    path: "albums",
    one: "album",
    many: "albums",
    label: "Galerie",
    singular: "album",
    article: "un",
    description: "Albums photo de la médiathèque.",
    Icon: Images,
    ...editorial,
    titleField: "title",
    columns: [
      { field: "category", label: "Rubrique" },
      { field: "takenOn", label: "Date", format: "date" },
    ],
    fields: [
      { name: "title", label: "Titre", type: "text", required: true, max: 180 },
      { name: "category", label: "Rubrique", type: "text", max: 60, required: true },
      { name: "description", label: "Description", type: "textarea", max: 1000, rows: 3 },
      {
        name: "photos",
        label: "Photos",
        type: "images",
        max: 60,
        required: true,
        help: "La première sert de couverture.",
      },
      { name: "takenOn", label: "Date", type: "date" },
      ORDER,
    ],
  },
  {
    key: "presse",
    path: "press-articles",
    one: "pressArticle",
    many: "pressArticles",
    label: "Revue de presse",
    singular: "article de presse",
    article: "un",
    description: "Articles de médias parlant de Simplon Mauritanie.",
    Icon: ScrollText,
    ...editorial,
    titleField: "title",
    columns: [
      { field: "outlet", label: "Média" },
      { field: "publishedOn", label: "Parution", format: "date" },
    ],
    fields: [
      { name: "title", label: "Titre", type: "text", required: true, max: 240 },
      { name: "outlet", label: "Média", type: "text", required: true, max: 120 },
      { name: "url", label: "Lien de l'article", type: "url", required: true },
      { name: "excerpt", label: "Extrait", type: "textarea", max: 600, rows: 3, required: true },
      { name: "imageUrl", label: "Image", type: "image" },
      { name: "publishedOn", label: "Date de parution", type: "date", required: true },
    ],
  },
  {
    key: "faq",
    path: "faqs",
    one: "faq",
    many: "faqs",
    label: "FAQ",
    singular: "question",
    article: "une",
    description: "Questions fréquentes, par rubrique du site.",
    Icon: HelpCircle,
    ...editorial,
    titleField: "question",
    columns: [{ field: "scope", label: "Rubrique", format: "option" }],
    fields: [
      { name: "question", label: "Question", type: "text", required: true, max: 300 },
      { name: "answer", label: "Réponse", type: "textarea", required: true, max: 3000 },
      { name: "scope", label: "Rubrique", type: "select", options: FAQ_SCOPES, required: true },
      ORDER,
    ],
  },
  {
    key: "offres",
    path: "job-offers",
    one: "jobOffer",
    many: "jobOffers",
    label: "Offres d'emploi",
    singular: "offre",
    article: "une",
    description: "Postes et stages ouverts ; une offre disparaît du site après sa date limite.",
    Icon: Briefcase,
    ...editorial,
    titleField: "title",
    columns: [
      { field: "contractType", label: "Contrat", format: "option" },
      { field: "deadline", label: "Date limite", format: "date" },
    ],
    sitePath: (item) => `/la-fabrique/offres/${String(item["slug"])}`,
    fields: [
      { name: "title", label: "Intitulé du poste", type: "text", required: true, max: 180 },
      {
        name: "summary",
        label: "Résumé (carte)",
        type: "textarea",
        max: 600,
        rows: 3,
        required: true,
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        max: 10_000,
        rows: 8,
        required: true,
      },
      {
        name: "contractType",
        label: "Type de contrat",
        type: "select",
        options: CONTRACT_TYPES,
        required: true,
      },
      { name: "location", label: "Lieu", type: "text", max: 160, required: true },
      { name: "duration", label: "Durée", type: "text", max: 80 },
      { name: "startsOn", label: "Prise de poste", type: "date" },
      { name: "deadline", label: "Date limite de candidature", type: "date", required: true },
      { name: "imageUrl", label: "Image", type: "image" },
      { name: "missions", label: "Missions", type: "strings", max: 15, required: true },
      { name: "profile", label: "Profil recherché", type: "strings", max: 15, required: true },
      { name: "skills", label: "Compétences", type: "strings", max: 15 },
    ],
  },
  {
    key: "promotions",
    path: "promotions",
    one: "promotion",
    many: "promotions",
    label: "Pop-up et diaporama",
    singular: "pop-up ou diapositive",
    article: "un",
    description: "Annonces de la page d'accueil, avec fenêtre de diffusion et compte à rebours.",
    Icon: Megaphone,
    editPermission: "settings.manage",
    deletePermission: "settings.manage",
    titleField: "title",
    columns: [
      { field: "kind", label: "Type", format: "option" },
      { field: "startsAt", label: "Début", format: "datetime" },
      { field: "endsAt", label: "Fin", format: "datetime" },
    ],
    fields: [
      { name: "title", label: "Nom interne", type: "text", required: true, max: 160 },
      { name: "kind", label: "Type", type: "select", options: PROMOTION_KINDS, required: true },
      {
        name: "imageUrl",
        label: "Image",
        type: "image",
        help: "Diapositive : photo de fond, en paysage (1920 × 1080 conseillé). Sans accroche ni texte, l'image est affichée en entier, comme une affiche.",
      },
      { name: "mobileImageUrl", label: "Image pour mobile (portrait)", type: "image" },
      { name: "imageAlt", label: "Description de l'image", type: "text", max: 255 },
      {
        name: "headline",
        label: "Accroche",
        type: "text",
        max: 160,
        help: "Grand titre de la bannière.",
      },
      { name: "text", label: "Texte", type: "textarea", max: 600, rows: 3 },
      { name: "ctaLabel", label: "Bouton — libellé", type: "text", max: 60 },
      { name: "ctaUrl", label: "Bouton — lien", type: "url" },
      {
        name: "videoUrl",
        label: "Vidéo de la diapositive (bouton « Voir la vidéo »)",
        type: "video",
      },
      { name: "startsAt", label: "Début de diffusion", type: "datetime" },
      { name: "endsAt", label: "Fin de diffusion", type: "datetime" },
      { name: "countdownTo", label: "Compte à rebours jusqu'au", type: "datetime" },
      { name: "countdownLabel", label: "Libellé du compte à rebours", type: "text", max: 100 },
      {
        name: "frequency",
        label: "Fréquence du pop-up",
        type: "select",
        options: PROMOTION_FREQUENCIES,
        required: true,
      },
      {
        name: "delaySeconds",
        label: "Délai d'ouverture du pop-up (secondes)",
        type: "number",
        min: 0,
        max: 120,
        required: true,
      },
      {
        name: "durationSeconds",
        label: "Durée d'une diapositive (secondes)",
        type: "number",
        min: 3,
        max: 60,
        required: true,
      },
      ORDER,
    ],
  },
];

/** Valeurs initiales d'un nouvel élément, quand elles diffèrent de la valeur vide. */
export const CREATE_DEFAULTS: Record<string, Record<string, unknown>> = {
  formations: { format: "onsite" },
  partenaires: { category: "recruiter" },
  faq: { scope: "general" },
  offres: { contractType: "cdd" },
  promotions: { kind: "popup", frequency: "session", delaySeconds: 2, durationSeconds: 8 },
};

export function findCollection(key: string): CollectionDefinition | undefined {
  return COLLECTIONS.find((collection) => collection.key === key);
}

/** Libellé d'une valeur codée d'une liste de choix. */
export function optionLabel(
  collection: CollectionDefinition,
  field: string,
  value: unknown,
): string {
  const definition = collection.fields.find((candidate) => candidate.name === field);
  if (definition?.type !== "select") return String(value ?? "");
  return definition.options.find((option) => option.value === value)?.label ?? String(value ?? "");
}
