import { PARTNER_CATEGORIES, type PartnerCategory } from "../partners/Partner.js";
import type { Permission } from "../users/Permissions.js";

/**
 * Modèle des pages du site vitrine : chaque page est une suite de sections, et chaque section une liste de
 * champs typés. Ce catalogue est la source unique de vérité :
 *  - l'API en déduit la validation de chaque section (infrastructure/web/validators/sections) ;
 *  - le back-office en déduit le formulaire d'édition (il le reçoit via GET /admin/pages) ;
 *  - le site vitrine lit le contenu publié via GET /pages/:page.
 * Ajouter une section = la déclarer ici et lui donner un contenu par défaut (database/seeds/sectionDefaults.ts).
 */

interface FieldBase {
  /** Clé du champ dans le contenu enregistré. */
  name: string;
  /** Libellé affiché dans le back-office. */
  label: string;
  required: boolean;
  /** Aide affichée sous le champ dans le back-office. */
  help: string;
}

export type ScalarField =
  | (FieldBase & { type: "text"; max: number })
  | (FieldBase & { type: "textarea"; max: number })
  /** Adresse « https://… » ou chemin interne du site commençant par « / ». */
  | (FieldBase & { type: "url" })
  | (FieldBase & { type: "image" })
  | (FieldBase & { type: "document" })
  /** Vidéo envoyée depuis le back-office, ou lien YouTube / Vimeo. */
  | (FieldBase & { type: "video" })
  | (FieldBase & { type: "number"; min: number; max: number })
  | (FieldBase & { type: "boolean" })
  | (FieldBase & { type: "icon" })
  | (FieldBase & { type: "select"; options: readonly { value: string; label: string }[] });

export type ListField = FieldBase & {
  type: "list";
  /** Nom d'un élément de la liste dans le back-office (« Chiffre », « Étape »…). */
  itemLabel: string;
  max: number;
  fields: readonly ScalarField[];
};

export type SectionField = ScalarField | ListField;

export type FieldType = SectionField["type"];

export interface SectionBlueprint {
  key: string;
  label: string;
  description: string;
  fields: readonly SectionField[];
}

export interface PageBlueprint {
  id: string;
  label: string;
  /** Adresse de la page sur le site vitrine ; `null` pour les paramètres communs à toutes les pages. */
  path: string | null;
  /** Permission requise pour modifier les sections de la page. */
  permission: Permission;
  sections: readonly SectionBlueprint[];
}

// --- Fabriques de champs ------------------------------------------------------------------------

type Options = { required?: boolean; help?: string };

const base = (name: string, label: string, options: Options): FieldBase => ({
  name,
  label,
  required: options.required ?? false,
  help: options.help ?? "",
});

const text = (name: string, label: string, max = 160, options: Options = {}): ScalarField => ({
  ...base(name, label, options),
  type: "text",
  max,
});
const textarea = (name: string, label: string, max = 1500, options: Options = {}): ScalarField => ({
  ...base(name, label, options),
  type: "textarea",
  max,
});
const url = (name: string, label: string, options: Options = {}): ScalarField => ({
  ...base(name, label, { help: "Adresse « https://… » ou page du site commençant par « / ».", ...options }),
  type: "url",
});
const image = (name: string, label: string, options: Options = {}): ScalarField => ({
  ...base(name, label, options),
  type: "image",
});
const document = (name: string, label: string, options: Options = {}): ScalarField => ({
  ...base(name, label, { help: "Document PDF envoyé depuis le back-office.", ...options }),
  type: "document",
});
const video = (name: string, label: string, options: Options = {}): ScalarField => ({
  ...base(name, label, { help: "Vidéo envoyée (MP4, WebM) ou lien YouTube / Vimeo.", ...options }),
  type: "video",
});
const number = (name: string, label: string, min = 0, max = 1_000_000_000, options: Options = {}): ScalarField => ({
  ...base(name, label, options),
  type: "number",
  min,
  max,
});
const icon = (name = "icon", label = "Icône"): ScalarField => ({ ...base(name, label, {}), type: "icon" });
const select = (
  name: string,
  label: string,
  options: readonly { value: string; label: string }[],
  fieldOptions: Options = {},
): ScalarField => ({ ...base(name, label, fieldOptions), type: "select", options });
const list = (
  name: string,
  label: string,
  itemLabel: string,
  max: number,
  fields: readonly ScalarField[],
  options: Options = {},
): ListField => ({ ...base(name, label, options), type: "list", itemLabel, max, fields });

// --- Groupes de champs récurrents (DRY) ---------------------------------------------------------

/** Sur-titre, titre et texte d'introduction : l'en-tête de presque toutes les sections. */
const heading = (options: { description?: boolean } = {}): ScalarField[] => [
  text("eyebrow", "Sur-titre", 80, { help: "Petit texte affiché au-dessus du titre." }),
  text("title", "Titre", 160, { required: true }),
  ...(options.description === false ? [] : [textarea("description", "Texte d'introduction", 1200)]),
];

const cta = (prefix = "cta", label = "Bouton") => [
  text(`${prefix}Label`, `${label} — libellé`, 60),
  url(`${prefix}Url`, `${label} — lien`),
];

/** `prefix` : champ « Préfixe » en plus, pour les sections qui l'affichent (« + 61 000 »). */
const figures = (options: { prefix?: boolean } = {}) =>
  list("figures", "Chiffres", "Chiffre", 8, [
    ...(options.prefix ? [text("prefix", "Préfixe", 6, { help: "Affiché avant la valeur, par exemple « + »." })] : []),
    number("value", "Valeur", 0, 1_000_000_000, { required: true }),
    text("suffix", "Suffixe", 6, { help: "Par exemple « + » ou « % »." }),
    text("label", "Libellé", 80, { required: true }),
    icon(),
  ]);

const cards = (name = "items", label = "Cartes", max = 8) =>
  list(name, label, "Carte", max, [icon(), text("title", "Titre", 100, { required: true }), textarea("text", "Texte", 400)]);

const steps = () =>
  list("steps", "Étapes", "Étape", 8, [text("title", "Titre", 100, { required: true }), textarea("text", "Texte", 400)]);

/** Aide des champs conservés dans le back-office mais pas (ou plus) affichés sur le site. */
const NOT_SHOWN = "Pas affiché sur le site pour l'instant.";

/** Copie de `fields` où l'aide des champs nommés est remplacée : dire ce qui s'affiche, sans retirer de champ. */
const withHelp = (fields: readonly ScalarField[], help: Record<string, string>): ScalarField[] =>
  fields.map((field) => (field.name in help ? { ...field, help: help[field.name]! } : field));

/** Bandeau d'en-tête des pages intérieures. */
const pageHero = (): SectionBlueprint => ({
  key: "hero",
  label: "Bannière",
  description: "Bandeau d'en-tête de la page.",
  fields: [...heading(), image("imageUrl", "Image de fond")],
});

const faqHeading = (): SectionBlueprint => ({
  key: "faq",
  label: "Questions fréquentes",
  description: "En-tête de la FAQ ; les questions se gèrent dans « FAQ ».",
  fields: heading(),
});

/** Familles de partenaires proposées dans « Nos partenaires » : une par catégorie de partenaire. */
const PARTNER_CATEGORY_OPTIONS: readonly { value: PartnerCategory; label: string }[] = PARTNER_CATEGORIES.map(
  (value) =>
    ({
      recruiter: { value, label: "Recruteurs" },
      pedagogical: { value, label: "Partenaires pédagogiques" },
      social_impact: { value, label: "Partenaires à impact social" },
      funder: { value, label: "Financeurs" },
      institutional: { value, label: "Partenaires institutionnels" },
    })[value],
);

const SOCIAL_NETWORKS = [
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "instagram", label: "Instagram" },
  { value: "x", label: "X (Twitter)" },
  { value: "youtube", label: "YouTube" },
  { value: "tiktok", label: "TikTok" },
  { value: "whatsapp", label: "WhatsApp" },
] as const;

// --- Catalogue ---------------------------------------------------------------------------------

export const PAGE_BLUEPRINTS: readonly PageBlueprint[] = [
  {
    id: "global",
    label: "Paramètres du site",
    path: null,
    permission: "settings.manage",
    sections: [
      {
        key: "identity",
        label: "Identité",
        description: "Nom, slogan et logos affichés dans l'en-tête et le pied de page.",
        fields: [
          text("siteName", "Nom du site", 80, { required: true }),
          text("tagline", "Slogan", 160),
          image("logoUrl", "Logo (fond clair)", { help: "Sans logo, le nom du site est affiché en texte." }),
          image("logoInverseUrl", "Logo (fond sombre)"),
        ],
      },
      {
        key: "header",
        label: "En-tête",
        description: "Bouton d'action et bandeau d'annonce affichés en haut de toutes les pages.",
        fields: [
          ...cta("cta", "Bouton principal"),
          text("announcementText", "Bandeau d'annonce", 160, { help: "Vide : aucun bandeau." }),
          url("announcementUrl", "Lien du bandeau d'annonce"),
        ],
      },
      {
        key: "footer",
        label: "Pied de page",
        description: "Coordonnées, horaires et réseaux sociaux.",
        fields: [
          textarea("description", "Présentation", 400, { help: "Texte affiché sous le logo." }),
          text("address", "Adresse", 200, { required: true }),
          text("phone", "Téléphone principal", 30),
          text("phoneSecondary", "Téléphone secondaire", 30),
          text("email", "E-mail", 254),
          text("openingHours", "Horaires", 120),
          text("copyright", "Mention de copyright", 160),
          list("socials", "Réseaux sociaux", "Réseau", 8, [
            select("network", "Réseau", SOCIAL_NETWORKS, { required: true }),
            url("url", "Lien du profil", { required: true }),
          ]),
        ],
      },
      {
        key: "newsletter",
        label: "Bloc newsletter",
        description:
          "Invitation à s'abonner, au-dessus du pied de page : illustration à gauche ; titre, texte, champ e-mail avec son bouton et lien « Vous avez une question ? » à droite.",
        fields: [
          ...heading(),
          text("buttonLabel", "Libellé du bouton", 40, { required: true }),
          text("placeholder", "Texte du champ e-mail", 80),
          image("imageUrl", "Illustration"),
          text("questionText", "Question sous le formulaire", 80, {
            help: "Par exemple « Vous avez une question ? ». Affichée seulement si le lien ci-dessous a un libellé et une adresse.",
          }),
          ...cta("question", "Lien de la question"),
        ],
      },
      {
        key: "contactCta",
        label: "Bandeau « Contactez-nous »",
        description: "Appel à l'action affiché en bas des pages intérieures.",
        fields: [...heading(), ...cta(), image("imageUrl", "Image")],
      },
      {
        key: "cookies",
        label: "Bandeau cookies",
        description: "Texte du bandeau de consentement. Changer la version redemande le consentement à tous.",
        fields: [
          text("title", "Titre", 160, { required: true }),
          textarea("description", "Texte", 800, { required: true }),
          text("acceptLabel", "Bouton « Accepter »", 40, { required: true }),
          text("refuseLabel", "Bouton « Refuser »", 40, { required: true }),
          text("customizeLabel", "Bouton « Personnaliser »", 40),
          text("policyLabel", "Lien vers la politique", 80),
          url("policyUrl", "Adresse de la politique de confidentialité"),
          text("version", "Version du bandeau", 20, { required: true, help: "Par exemple « 2026-11 »." }),
        ],
      },
      {
        key: "seo",
        label: "Référencement",
        description: "Valeurs par défaut des moteurs de recherche et des aperçus de partage.",
        fields: [
          text("defaultTitle", "Titre par défaut", 70, { required: true }),
          textarea("defaultDescription", "Description par défaut", 160, { required: true }),
          image("shareImageUrl", "Image de partage par défaut"),
        ],
      },
    ],
  },
  {
    id: "home",
    label: "Accueil",
    path: "/",
    permission: "content.edit",
    sections: [
      {
        key: "hero",
        label: "Bannière",
        description: "Grand bandeau d'ouverture de la page d'accueil.",
        fields: [
          ...heading(),
          text("highlight", "Mot mis en valeur dans le titre", 60),
          ...cta("primaryCta", "Bouton principal"),
          ...cta("secondaryCta", "Bouton secondaire"),
          list("images", "Photos", "Photo", 5, [
            image("imageUrl", "Photo", { required: true }),
            text("alt", "Description de la photo", 160),
          ]),
          video("videoUrl", "Vidéo de présentation"),
        ],
      },
      {
        key: "about",
        label: "Rejoignez la communauté",
        description:
          "Titre dans un encadré rouge, texte, deux chiffres en anneau, citation et bouton à gauche ; trois photos et un badge à droite.",
        fields: [
          ...heading(),
          list("rings", "Chiffres en anneau", "Chiffre", 2, [
            number("value", "Pourcentage", 0, 100, { required: true }),
            text("label", "Libellé", 80, { required: true }),
            text("text", "Précision", 80, { help: "Sous le libellé, par exemple « Dans nos promotions »." }),
          ]),
          textarea("quote", "Citation", 200, { help: "Dans l'encadré rose sous les chiffres." }),
          image("imageUrl", "Grande photo"),
          image("image2Url", "Petite photo 1", { help: "En haut à droite." }),
          image("image3Url", "Petite photo 2", { help: "En bas à droite." }),
          text("badge", "Badge sur la photo", 80, { help: "Par exemple « + 1 000 apprenant·es formé·es »." }),
          { ...cards("highlights", "Points forts", 6), help: NOT_SHOWN },
          ...cta(),
        ],
      },
      {
        key: "trainings",
        label: "Nos formations",
        description: "En-tête ; les formations mises en avant se gèrent dans « Formations ».",
        fields: [...heading(), ...cta()],
      },
      {
        key: "impact",
        label: "Notre impact",
        description:
          "Texte, chiffres en pourcentage affichés en jauges et bouton de téléchargement à gauche ; photo et carte du rapport à droite.",
        fields: [
          ...heading(),
          { ...figures(), help: "Seuls les chiffres en pourcentage (suffixe « % ») s'affichent, en jauges, sans icône." },
          image("imageUrl", "Photo"),
          text("reportTitle", "Carte du rapport — titre", 120, { help: "Par exemple « Découvrez notre impact 2025 ! »." }),
          image("reportImageUrl", "Carte du rapport — image"),
          document("reportUrl", "Rapport à télécharger (PDF)"),
          text("reportLabel", "Bouton de téléchargement — libellé", 60),
        ],
      },
      {
        key: "recruitment",
        label: "Recruter nos talents",
        description: "Pas affiché sur l'accueil pour l'instant (la maquette n'a pas ce bloc).",
        fields: [...heading(), image("imageUrl", "Image"), steps(), ...cta()],
      },
      {
        key: "testimonials",
        label: "Témoignages",
        description:
          "En-tête, photo à gauche, puis le témoignage choisi (les témoignages se gèrent dans « Témoignages ») et les photos des personnes pour passer de l'un à l'autre.",
        fields: [...heading(), image("imageUrl", "Photo")],
      },
      {
        key: "projects",
        label: "Projets",
        description: "En-tête ; les projets mis en avant se gèrent dans « Projets ».",
        fields: [...heading(), ...cta()],
      },
      {
        key: "news",
        label: "Actualités",
        description: "En-tête ; les dernières actualités s'affichent automatiquement.",
        fields: [...heading(), ...cta()],
      },
      {
        key: "media",
        label: "Galerie et presse",
        description:
          "Deux colonnes : la galerie (photos des albums, filtrées par catégorie, 6 par page) et la revue de presse (5 par page). L'en-tête et le bouton ne s'affichent pas.",
        fields: [
          ...withHelp([...heading(), ...cta()], {
            eyebrow: NOT_SHOWN,
            title: NOT_SHOWN,
            description: NOT_SHOWN,
            ctaLabel: NOT_SHOWN,
            ctaUrl: NOT_SHOWN,
          }),
          text("galleryTitle", "Titre de la galerie", 80),
          text("pressTitle", "Titre de la revue de presse", 80),
        ],
      },
      {
        key: "partners",
        label: "Partenaires",
        description: "Texte et bouton à gauche, logos des partenaires mis en avant à droite.",
        fields: [...heading(), ...cta()],
      },
      {
        key: "partnerCta",
        label: "Devenir partenaire",
        description: "Pas affiché sur l'accueil pour l'instant : le bouton est dans la section « Partenaires ».",
        fields: [...heading(), ...cta(), image("imageUrl", "Image")],
      },
    ],
  },
  {
    id: "fabrique",
    label: "La Fabrique",
    path: "/la-fabrique",
    permission: "content.edit",
    sections: [
      {
        key: "hero",
        label: "Bannière",
        description: "Bandeau rouge incliné, comme Formations et Partenariats : la pastille reprend le sur-titre, puis le titre.",
        fields: [
          ...withHelp(heading(), { description: NOT_SHOWN }),
          { ...image("imageUrl", "Image de fond"), help: NOT_SHOWN },
          ...cta().map((field) => ({ ...field, help: NOT_SHOWN })),
        ],
      },
      {
        key: "story",
        label: "Notre histoire",
        description:
          "Sur le site, seule l'image est utilisée, dans le bloc « Nous rejoindre ».",
        fields: [
          ...withHelp(heading(), { eyebrow: NOT_SHOWN, title: NOT_SHOWN, description: NOT_SHOWN }),
          image("imageUrl", "Image", { help: "Bloc « Nous rejoindre »." }),
          video("videoUrl", "Vidéo", { help: NOT_SHOWN }),
        ],
      },
      {
        key: "pedagogy",
        label: "Notre pédagogie",
        description: "Une pastille par carte ; sur le site, la carte choisie affiche son image, son titre et son texte.",
        fields: [
          ...heading(),
          image("imageUrl", "Image par défaut", { help: "Affichée pour une carte qui n'a pas sa propre image." }),
          list("items", "Cartes", "Carte", 8, [
            icon(),
            text("title", "Titre", 100, { required: true }),
            textarea("text", "Texte", 400),
            image("imageUrl", "Image", { help: "Affichée quand on choisit cette carte sur le site." }),
          ]),
        ],
      },
      {
        key: "values",
        label: "Nos missions",
        description: "Carrousel de cartes (icône, titre, texte), trois visibles à la fois sur grand écran.",
        fields: [...heading(), cards()],
      },
      {
        key: "figures",
        label: "Chiffres clés",
        description:
          "« Notre impact en chiffres » : photo, les 5 premiers chiffres en cartes avec icône, carte rouge du rapport d'impact, puis une phrase et un bouton. Les chiffres suivants ne s'affichent que s'ils sont en pourcentage (suffixe « % ») : en jauges dans le bloc « Nous rejoindre ».",
        fields: [
          ...withHelp(heading(), { eyebrow: NOT_SHOWN, description: NOT_SHOWN }),
          text("highlight", "Passage souligné dans le titre", 60, { help: "Par exemple « en chiffres », souligné en rouge." }),
          figures({ prefix: true }),
          image("imageUrl", "Photo"),
          text("reportTitle", "Carte du rapport — titre", 120, { help: "Par exemple « Découvrez notre rapport d'impact »." }),
          document("reportUrl", "Rapport à télécharger (PDF)"),
          text("reportLabel", "Bouton de téléchargement — libellé", 60),
          textarea("closing", "Phrase sous les chiffres", 300, { help: "À côté du bouton, par exemple « Vous partagez ces engagements ? »." }),
          ...cta(),
        ],
      },
      {
        key: "recruitment",
        label: "Processus de recrutement",
        description: "Pas affiché sur le site pour l'instant (la maquette de La Fabrique n'a pas ce bloc).",
        fields: [...heading(), steps()],
      },
      {
        key: "jobs",
        label: "Nous rejoindre",
        description:
          "Bloc final de la page : sur-titre, titre et texte, image de « Notre histoire », jauges de « Chiffres clés », puis les boutons « Offres en cours » et « Nous rejoindre ».",
        fields: [
          ...heading(),
          text("spontaneousTitle", "Candidature spontanée — titre", 120, { help: NOT_SHOWN }),
          textarea("spontaneousText", "Candidature spontanée — texte", 600, { help: NOT_SHOWN }),
        ],
      },
      {
        key: "spontaneous",
        label: "Page Candidature spontanée — panneau",
        description: "Panneau rouge de la page Candidature spontanée : accroche, étapes et message de confirmation.",
        fields: [
          ...heading(),
          steps(),
          textarea("successMessage", "Message de confirmation", 400, {
            help: "Affiché une fois la candidature envoyée.",
          }),
        ],
      },
    ],
  },
  {
    id: "trainings",
    label: "Formations",
    path: "/formations",
    permission: "content.edit",
    sections: [
      {
        ...pageHero(),
        description: "Bandeau rouge incliné : la pastille reprend le sur-titre, puis le titre.",
        fields: withHelp(pageHero().fields as ScalarField[], { description: NOT_SHOWN, imageUrl: NOT_SHOWN }),
      },
      {
        key: "stats",
        label: "Statistiques",
        description: "Chiffres des formations (taux d'insertion, apprenant·es formé·es…).",
        fields: [...heading(), figures(), ...cta()],
      },
      { key: "process", label: "Comment candidater", description: "Étapes de candidature.", fields: [...heading(), steps()] },
      faqHeading(),
    ],
  },
  {
    id: "intakes",
    label: "Rentrées",
    path: "/rentrees",
    permission: "content.edit",
    sections: [
      pageHero(),
      {
        key: "open",
        label: "Formations à venir",
        description: "En-tête des rentrées pas encore commencées (candidatures ouvertes ou bientôt).",
        fields: heading(),
      },
      {
        key: "ongoing",
        label: "Sessions en cours",
        description: "En-tête des sessions déjà commencées.",
        fields: heading(),
      },
      {
        key: "form",
        label: "Formulaire de candidature",
        description: "En-tête, introduction de chaque étape et message de confirmation du formulaire (page Candidater).",
        fields: [
          ...heading(),
          textarea("stepIntro1", "Introduction de l'étape 1 (informations personnelles)", 300),
          textarea("stepIntro2", "Introduction de l'étape 2 (profil et parcours)", 300),
          textarea("stepIntro3", "Introduction de l'étape 3 (motivation et projet)", 300),
          textarea("successMessage", "Message après l'envoi", 400, { required: true }),
        ],
      },
      {
        key: "apply",
        label: "Page Candidater — panneau",
        description: "Panneau rouge de la page Candidater : accroche et étapes de la candidature.",
        fields: [...heading(), steps()],
      },
      faqHeading(),
    ],
  },
  {
    id: "partnerships",
    label: "Partenariats",
    path: "/partenariats",
    permission: "content.edit",
    sections: [
      {
        ...pageHero(),
        description: "Bandeau rouge incliné : la pastille reprend le sur-titre, puis le titre.",
        fields: withHelp(pageHero().fields as ScalarField[], { description: NOT_SHOWN, imageUrl: NOT_SHOWN }),
      },
      {
        key: "network",
        label: "Réseau d'entreprises",
        description:
          "Texte et cartes à gauche (une carte visible à la fois, les autres défilent), trois photos à droite, puis le bouton.",
        fields: [
          ...heading(),
          image("imageUrl", "Grande image", { help: "En haut, sur toute la largeur." }),
          image("image2Url", "Petite image 1", { help: "En bas à gauche." }),
          image("image3Url", "Petite image 2", { help: "En bas à droite." }),
          cards("cards", "Cartes", 6),
          ...cta(),
        ],
      },
      {
        key: "solidarity",
        label: "Engagement solidaire",
        description:
          "Trois cartes (icône, titre, texte), chacune avec « Faire une demande » : demande de partenariat de type « Financer des programmes ».",
        fields: [...heading(), image("imageUrl", "Image", { help: NOT_SHOWN }), cards("cards", "Cartes", 6)],
      },
      {
        key: "fabriques",
        label: "Créer une fabrique",
        description:
          "Trois cartes (icône, titre, texte), chacune avec « Faire une demande » : demande de partenariat de type « Créer une fabrique ».",
        fields: [...heading(), image("imageUrl", "Image", { help: NOT_SHOWN }), cards("cards", "Cartes", 6)],
      },
      {
        key: "partners",
        label: "Nos partenaires",
        description:
          "En-tête, puis un bloc par famille : logos des partenaires de la catégorie choisie (gérés dans « Partenaires ») à côté d'un titre et d'un texte. Un partenaire dont la catégorie n'a pas de famille ici ne s'affiche pas sur cette page.",
        fields: [
          ...heading(),
          list("groups", "Familles", "Famille", 5, [
            select("category", "Catégorie de partenaires", PARTNER_CATEGORY_OPTIONS, { required: true }),
            text("title", "Titre", 120, { required: true }),
            textarea("text", "Texte", 600),
          ]),
        ],
      },
      {
        key: "form",
        label: "Page Demande de partenariat",
        description:
          "Page du formulaire (« Nous rejoindre », « Faire une demande ») : panneau rouge (accroche et étapes) et message de confirmation.",
        fields: [
          ...heading(),
          steps(),
          textarea("successMessage", "Message après l'envoi", 400, { required: true }),
        ],
      },
      faqHeading(),
    ],
  },
  {
    id: "solutions",
    label: "Nos solutions",
    path: "/nos-solutions",
    permission: "content.edit",
    sections: [
      {
        key: "hero",
        label: "Bannière",
        description: "Bandeau rouge incliné : la pastille reprend le sur-titre, puis le titre.",
        fields: [
          ...withHelp(heading(), { description: NOT_SHOWN }),
          image("imageUrl", "Image de fond", { help: NOT_SHOWN }),
          ...withHelp(cta(), { ctaLabel: NOT_SHOWN, ctaUrl: NOT_SHOWN }),
        ],
      },
      {
        key: "services",
        label: "Simplon Solutions",
        description:
          "Agence IT et marketing digital : photo avec le logo en vignette, texte, liste cochée des services sur deux colonnes (le texte d'un service s'affiche en info-bulle au survol) et bouton.",
        fields: [
          ...heading(),
          image("imageUrl", "Photo"),
          image("logoUrl", "Logo", { help: "Affiché dans la vignette blanche sur la photo." }),
          text("logoCaption", "Légende du logo", 120, { help: "Sous le logo, dans la vignette." }),
          list("items", "Services", "Service", 8, [
            ...withHelp([icon()], { icon: NOT_SHOWN }),
            text("title", "Titre", 100, { required: true, help: "Affiché dans la liste cochée." }),
            textarea("text", "Texte", 500, { help: "Affiché dans une info-bulle au survol du service." }),
            url("linkUrl", "Lien", { help: NOT_SHOWN }),
          ]),
          ...cta(),
        ],
      },
      {
        key: "business",
        label: "Simpl'IA",
        description:
          "Bloc sur fond bleu : texte et bouton à gauche, photo avec le logo en vignette à droite, puis des cartes (icône, titre, texte) qui passent en rouge au survol.",
        fields: [
          ...heading(),
          image("imageUrl", "Photo"),
          image("logoUrl", "Logo", { help: "Affiché dans la vignette blanche sur la photo." }),
          text("logoCaption", "Légende du logo", 120, { help: "Sous le logo, dans la vignette." }),
          ...cta("link", "Bouton"),
          cards("cards", "Cartes", 6),
        ],
      },
      {
        ...faqHeading(),
        description:
          "Titre centré, souligné de rouge, puis les questions « Nos solutions » gérées dans « FAQ » (5 par page).",
        fields: [...heading(), image("imageUrl", "Image", { help: NOT_SHOWN })],
      },
      {
        key: "action",
        label: "Passons à l'action",
        description: "Bandeau final sur photo assombrie : titre, texte et bouton.",
        fields: [...heading(), image("imageUrl", "Photo de fond"), ...cta()],
      },
    ],
  },
  {
    id: "projects",
    label: "Projets",
    path: "/projets",
    permission: "content.edit",
    sections: [
      {
        ...pageHero(),
        description: "Bandeau rouge incliné : la pastille reprend le sur-titre, puis le titre.",
        fields: withHelp(pageHero().fields as ScalarField[], { description: NOT_SHOWN, imageUrl: NOT_SHOWN }),
      },
    ],
  },
  {
    id: "news",
    label: "Actualités",
    path: "/actualites",
    permission: "content.edit",
    sections: [
      {
        ...pageHero(),
        description: "Bandeau rouge incliné : la pastille reprend le sur-titre, puis le titre.",
        fields: withHelp(pageHero().fields as ScalarField[], { description: NOT_SHOWN, imageUrl: NOT_SHOWN }),
      },
    ],
  },
  {
    id: "media",
    label: "Médiathèque",
    path: "/mediatheque",
    permission: "content.edit",
    sections: [
      {
        ...pageHero(),
        description: "Bandeau rouge incliné : la pastille reprend le sur-titre, puis le titre.",
        fields: withHelp(pageHero().fields as ScalarField[], { description: NOT_SHOWN, imageUrl: NOT_SHOWN }),
      },
      {
        key: "gallery",
        label: "Galerie",
        description:
          "En-tête de la galerie, puis les albums publiés dans « Galerie » : pastilles par catégorie, « Tous » montre les albums, une catégorie montre toutes ses photos.",
        fields: heading(),
      },
      {
        key: "press",
        label: "Revue de presse",
        description: "En-tête de la revue de presse, puis les articles publiés dans « Revue de presse », sur deux colonnes.",
        fields: heading(),
      },
    ],
  },
  {
    id: "jobs",
    label: "Offres d'emploi",
    path: "/la-fabrique/offres",
    permission: "content.edit",
    sections: [
      {
        ...pageHero(),
        description: "Bandeau rouge incliné : la pastille reprend le sur-titre, puis le titre.",
        fields: withHelp(pageHero().fields as ScalarField[], { description: NOT_SHOWN, imageUrl: NOT_SHOWN }),
      },
      {
        key: "empty",
        label: "Aucune offre",
        description: "Message affiché à la place de la liste quand aucune offre n'est publiée.",
        fields: heading({ description: true }).filter((field) => field.name !== "eyebrow"),
      },
    ],
  },
  {
    id: "faq",
    label: "FAQ",
    path: "/faq",
    permission: "content.edit",
    sections: [
      {
        ...pageHero(),
        description: "Bandeau rouge incliné : la pastille reprend le sur-titre, puis le titre.",
        fields: withHelp(pageHero().fields as ScalarField[], { description: NOT_SHOWN, imageUrl: NOT_SHOWN }),
      },
      {
        key: "questions",
        label: "Questions",
        description:
          "Titre centré et texte, puis toutes les questions publiées dans « FAQ », sur deux colonnes ; la première est ouverte.",
        fields: withHelp(heading(), { eyebrow: NOT_SHOWN }),
      },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    path: "/contact",
    permission: "content.edit",
    sections: [
      pageHero(),
      {
        key: "form",
        label: "Formulaire de contact",
        description: "En-tête, textes autour du formulaire, sujets proposés et message de confirmation.",
        fields: [
          ...heading(),
          text("formTitle", "Titre au-dessus du formulaire", 120),
          textarea("visualText", "Phrase du visuel (affichée sans image de bannière)", 200),
          list("subjects", "Sujets proposés", "Sujet", 10, [text("label", "Sujet", 80, { required: true })]),
          textarea("successMessage", "Message après l'envoi", 400, { required: true }),
        ],
      },
      {
        key: "centres",
        label: "Nos centres",
        description: "Adresses des centres de formation.",
        fields: [
          ...heading({ description: false }),
          list("items", "Centres", "Centre", 10, [
            text("name", "Nom", 120, { required: true }),
            text("address", "Adresse", 200, { required: true }),
            text("city", "Ville", 80, { required: true }),
            text("phone", "Téléphone", 30),
            text("email", "E-mail", 254),
            text("openingHours", "Horaires", 120),
            url("mapUrl", "Lien de carte (Google Maps, OpenStreetMap)"),
          ]),
        ],
      },
    ],
  },
  {
    id: "legal",
    label: "Pages légales",
    path: "/mentions-legales",
    permission: "settings.manage",
    sections: [
      {
        key: "notice",
        label: "Mentions légales",
        description: "Éditeur, hébergeur, propriété intellectuelle.",
        fields: [text("title", "Titre", 160, { required: true }), textarea("content", "Contenu", 20_000, { required: true })],
      },
      {
        key: "privacy",
        label: "Politique de confidentialité",
        description: "Données personnelles et cookies.",
        fields: [text("title", "Titre", 160, { required: true }), textarea("content", "Contenu", 20_000, { required: true })],
      },
    ],
  },
];

export function findPage(pageId: string): PageBlueprint | undefined {
  return PAGE_BLUEPRINTS.find((page) => page.id === pageId);
}

export function findSection(pageId: string, key: string): { page: PageBlueprint; section: SectionBlueprint } | undefined {
  const page = findPage(pageId);
  const section = page?.sections.find((candidate) => candidate.key === key);
  return page && section ? { page, section } : undefined;
}
