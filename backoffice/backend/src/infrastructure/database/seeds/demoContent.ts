import type { ArticleFields } from "../../../domain/entities/articles/Article.js";
import type { IntakeFields } from "../../../domain/entities/intakes/Intake.js";
import type { JobOfferFields } from "../../../domain/entities/jobs/JobOffer.js";
import type { PartnerFields } from "../../../domain/entities/partners/Partner.js";
import type { ProjectFields } from "../../../domain/entities/projects/Project.js";
import type { PublicationStatus } from "../../../domain/entities/shared/Publication.js";
import type { TestimonialFields } from "../../../domain/entities/testimonials/Testimonial.js";
import type { TrainingFields } from "../../../domain/entities/trainings/Training.js";

/** Contenu de démonstration : ses champs et son état de publication. */
export interface DemoContent<F> {
  status: PublicationStatus;
  fields: F;
}

/** Formation de démonstration : la catégorie est désignée par son nom, résolu à l'insertion. */
export interface DemoTraining extends DemoContent<Omit<TrainingFields, "categoryId">> {
  category: string | null;
}

/** Rentrée de démonstration : la formation est désignée par son titre, résolu à l'insertion. */
export interface DemoIntake extends DemoContent<Omit<IntakeFields, "trainingId">> {
  trainingTitle: string | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Contenus de démonstration, datés par rapport à l'exécution : les rentrées et offres restent
 * cohérentes (candidatures ouvertes, à venir ou fermées) quel que soit le jour du seed.
 */
export function createDemoContent(now: Date): {
  trainings: DemoTraining[];
  intakes: DemoIntake[];
  projects: DemoContent<ProjectFields>[];
  articles: DemoContent<ArticleFields>[];
  testimonials: DemoContent<TestimonialFields>[];
  partners: DemoContent<PartnerFields>[];
  jobOffers: DemoContent<JobOfferFields>[];
} {
  const day = (offset: number) => new Date(now.getTime() + offset * DAY_MS);

  return {
    trainings: [
      {
        status: "published",
        category: "Développement",
        fields: {
          title: "Développeur web et web mobile",
          tag: "Certifiante",
          summary: "Apprenez à concevoir et développer des applications web modernes, du front au back.",
          content: [
            {
              type: "paragraph",
              lead: "Une formation intensive et professionnalisante",
              text: "Sept mois pour passer de débutant à développeur autonome, avec des projets réels commandités par nos partenaires.",
            },
            {
              type: "list",
              items: [
                "HTML, CSS et JavaScript moderne",
                "React et API REST",
                "Node.js et bases de données SQL",
                "Méthodes Agile et travail en équipe",
              ],
            },
          ],
          icon: "code",
          imageUrl: null,
          duration: "7 mois",
          format: "onsite",
          location: "Nouakchott",
          skills: ["Développement front-end", "Développement back-end", "Gestion de projet Agile"],
          careers: ["Développeur web", "Développeur full-stack", "Intégrateur web"],
          prerequisites: ["Baccalauréat ou équivalent", "Motivation pour le numérique", "Logique et rigueur"],
          applyUrl: null,
          isFeatured: true,
          displayOrder: 1,
        },
      },
      {
        status: "published",
        category: "Data et intelligence artificielle",
        fields: {
          title: "Data analyst",
          tag: "Certifiante",
          summary: "Transformez les données en décisions : analyse, visualisation et bases de l'IA.",
          content: [
            {
              type: "paragraph",
              lead: "",
              text: "Une formation orientée pratique, avec des jeux de données issus d'organisations mauritaniennes.",
            },
          ],
          icon: "database",
          imageUrl: null,
          duration: "6 mois",
          format: "hybrid",
          location: "Nouakchott",
          skills: ["SQL", "Python", "Visualisation de données", "Statistiques appliquées"],
          careers: ["Data analyst", "Analyste décisionnel", "Assistant data scientist"],
          prerequisites: ["Baccalauréat ou équivalent", "Goût pour les chiffres"],
          applyUrl: null,
          isFeatured: true,
          displayOrder: 2,
        },
      },
      {
        status: "published",
        category: "Cybersécurité et réseaux",
        fields: {
          title: "Technicien supérieur en cybersécurité",
          tag: "Certifiante",
          summary: "Protégez les systèmes d'information et accompagnez les organisations face aux menaces.",
          content: [
            {
              type: "paragraph",
              lead: "",
              text: "Réseaux, systèmes et sécurité offensive et défensive, avec des mises en situation concrètes.",
            },
          ],
          icon: "shield-check",
          imageUrl: null,
          duration: "8 mois",
          format: "onsite",
          location: "Nouakchott",
          skills: ["Administration réseau", "Sécurité des systèmes", "Gestion des incidents"],
          careers: ["Technicien cybersécurité", "Administrateur systèmes et réseaux"],
          prerequisites: ["Baccalauréat technique ou équivalent"],
          applyUrl: null,
          isFeatured: false,
          displayOrder: 3,
        },
      },
      {
        status: "published",
        category: "Design et marketing digital",
        fields: {
          title: "UX/UI designer",
          tag: "Certifiante",
          summary: "Concevez des expériences numériques utiles, accessibles et agréables à utiliser.",
          content: [
            {
              type: "paragraph",
              lead: "",
              text: "Recherche utilisateur, wireframes, prototypes et design system : une formation par la pratique.",
            },
          ],
          icon: "palette",
          imageUrl: null,
          duration: "5 mois",
          format: "online",
          location: "À distance",
          skills: ["Recherche utilisateur", "Figma", "Accessibilité numérique"],
          careers: ["UX designer", "UI designer", "Product designer junior"],
          prerequisites: ["Portfolio ou motivation à créer"],
          applyUrl: null,
          isFeatured: false,
          displayOrder: 4,
        },
      },
      {
        status: "draft",
        category: "Inclusion numérique",
        fields: {
          title: "Initiation aux métiers du numérique",
          tag: "Découverte",
          summary: "Un parcours court pour découvrir les métiers du numérique et choisir sa voie.",
          content: [
            {
              type: "paragraph",
              lead: "",
              text: "Brouillon en préparation avec les équipes pédagogiques.",
            },
          ],
          icon: "lightbulb",
          imageUrl: null,
          duration: "4 semaines",
          format: "onsite",
          location: "Nouakchott",
          skills: [],
          careers: [],
          prerequisites: [],
          applyUrl: null,
          isFeatured: false,
          displayOrder: 5,
        },
      },
    ],

    intakes: [
      {
        status: "published",
        trainingTitle: "Développeur web et web mobile",
        fields: {
          title: "Rentrée développeur web — février 2027",
          description: "Candidatures ouvertes pour la prochaine promotion de développeurs web.",
          imageUrl: null,
          campus: "Nouakchott",
          duration: "7 mois",
          applicationOpensAt: day(-15),
          applicationClosesAt: day(30),
          startsAt: day(60),
          seats: 25,
          applyUrl: null,
          displayOrder: 1,
        },
      },
      {
        status: "published",
        trainingTitle: "Data analyst",
        fields: {
          title: "Rentrée data analyst — avril 2027",
          description: "Les candidatures ouvriront prochainement pour la promotion data analyst.",
          imageUrl: null,
          campus: "Nouakchott",
          duration: "6 mois",
          applicationOpensAt: day(20),
          applicationClosesAt: day(70),
          startsAt: day(100),
          seats: 20,
          applyUrl: null,
          displayOrder: 2,
        },
      },
      {
        status: "draft",
        trainingTitle: "Technicien supérieur en cybersécurité",
        fields: {
          title: "Rentrée cybersécurité — septembre 2026",
          description: "Session terminée : les candidatures sont closes.",
          imageUrl: null,
          campus: "Nouakchott",
          duration: "8 mois",
          applicationOpensAt: day(-120),
          applicationClosesAt: day(-90),
          startsAt: day(-30),
          seats: null,
          applyUrl: null,
          displayOrder: 3,
        },
      },
    ],

    projects: [
      {
        status: "published",
        fields: {
          title: "Fabrique numérique de Nouakchott",
          summary: "Un lieu d'apprentissage et de production numérique ouvert aux jeunes de la capitale.",
          description:
            "La Fabrique numérique accompagne les jeunes dans la découverte des métiers du numérique et la réalisation de projets concrets.\n\nElle réunit formation, accompagnement et espace de travail partagé.",
          objectives: ["Former 120 jeunes par an", "Accompagner 20 projets entrepreneuriaux"],
          results: ["80 jeunes formés en 2026", "12 projets accompagnés"],
          imageUrl: null,
          gallery: [],
          partnerNames: "Ministère de la Transformation numérique, Mauritel",
          period: "2025 – 2027",
          location: "Nouakchott",
          isFeatured: true,
          displayOrder: 1,
        },
      },
      {
        status: "published",
        fields: {
          title: "Elles codent le futur",
          summary: "Un programme dédié aux femmes pour ouvrir la voie vers les métiers techniques.",
          description:
            "Elles codent le futur propose des parcours de formation, du mentorat et un réseau d'alumni pour les femmes qui se lancent dans le code.",
          objectives: ["Favoriser la mixité dans le numérique", "Créer un réseau d'alumni actif"],
          results: ["45 femmes formées", "12 mentor·es engagé·es"],
          imageUrl: null,
          gallery: [],
          partnerNames: "Mauritel, Tech Hub Sahara",
          period: "2024 – 2027",
          location: "Nouakchott",
          isFeatured: true,
          displayOrder: 2,
        },
      },
      {
        status: "published",
        fields: {
          title: "Écoles connectées",
          summary: "Équiper et former les écoles partenaires aux usages pédagogiques du numérique.",
          description:
            "Le projet Écoles connectées installe des espaces numériques dans les établissements et forme les enseignants aux outils pédagogiques.",
          objectives: ["Équiper 10 écoles", "Former 100 enseignants"],
          results: ["6 écoles équipées", "60 enseignants formés"],
          imageUrl: null,
          gallery: [],
          partnerNames: "Université de Nouakchott",
          period: "2026 – 2028",
          location: "Nouakchott et Nouadhibou",
          isFeatured: false,
          displayOrder: 3,
        },
      },
      {
        status: "draft",
        fields: {
          title: "Atlas des compétences numériques",
          summary: "Cartographier les besoins en compétences numériques des entreprises mauritaniennes.",
          description: "Étude en cours de préparation avec les partenaires économiques.",
          objectives: ["Identifier les métiers en tension", "Cartographier les besoins de formation"],
          results: [],
          imageUrl: null,
          gallery: [],
          partnerNames: "Chambres de commerce et entreprises partenaires",
          period: "2027",
          location: "Mauritanie",
          isFeatured: false,
          displayOrder: 4,
        },
      },
    ],

    articles: [
      {
        status: "published",
        fields: {
          title: "Une nouvelle promotion de développeurs diplômée",
          subtitle: "Cérémonie de remise des certificats",
          excerpt: "Vingt-cinq jeunes ont reçu leur certificat de développeur web après sept mois de formation.",
          content: [
            {
              type: "paragraph",
              lead: "",
              text: "La cérémonie s'est tenue en présence des partenaires, des familles et de toute l'équipe pédagogique.",
            },
            {
              type: "list",
              items: ["25 diplômé·es", "18 stages en entreprise", "7 projets présentés"],
            },
          ],
          coverImageUrl: null,
          gallery: [],
          category: "Événement",
          linkUrl: null,
          linkLabel: "",
        },
      },
      {
        status: "published",
        fields: {
          title: "Simplon Mauritanie renforce son réseau de partenaires",
          subtitle: "Trois nouveaux partenariats signés",
          excerpt: "De nouvelles entreprises rejoignent le programme pour accueillir des stagiaires et recruter des talents.",
          content: [
            {
              type: "paragraph",
              lead: "",
              text: "Ces partenariats ouvrent des opportunités de stages et d'emplois aux apprenants de toutes les promotions.",
            },
          ],
          coverImageUrl: null,
          gallery: [],
          category: "Partenariat",
          linkUrl: null,
          linkLabel: "",
        },
      },
      {
        status: "published",
        fields: {
          title: "Retour sur la journée portes ouvertes",
          subtitle: "Découvrir les métiers du numérique",
          excerpt: "Plus de 200 visiteurs ont découvert les formations et rencontré les équipes et les alumni.",
          content: [
            {
              type: "paragraph",
              lead: "",
              text: "Ateliers, démonstrations et témoignages ont rythmé cette journée dédiée à l'orientation.",
            },
          ],
          coverImageUrl: null,
          gallery: [],
          category: "Événement",
          linkUrl: null,
          linkLabel: "",
        },
      },
      {
        status: "published",
        fields: {
          title: "Les métiers du numérique qui recrutent en 2027",
          subtitle: "Les tendances du marché",
          excerpt: "Développement, data et cybersécurité : les compétences les plus recherchées cette année.",
          content: [
            {
              type: "paragraph",
              lead: "",
              text: "Les entreprises mauritaniennes accélèrent leur transformation numérique et recrutent des profils techniques.",
            },
          ],
          coverImageUrl: null,
          gallery: [],
          category: "Métiers",
          linkUrl: null,
          linkLabel: "",
        },
      },
      {
        status: "draft",
        fields: {
          title: "Coulisses : une semaine à la Fabrique numérique",
          subtitle: "Reportage",
          excerpt: "Immersion dans le quotidien des apprenants et de l'équipe pédagogique.",
          content: [
            {
              type: "paragraph",
              lead: "",
              text: "Article en cours de rédaction.",
            },
          ],
          coverImageUrl: null,
          gallery: [],
          category: "Reportage",
          linkUrl: null,
          linkLabel: "",
        },
      },
    ],

    testimonials: [
      {
        status: "published",
        fields: {
          fullName: "Aïssata Mint Mohamed",
          position: "Développeuse web, promo 2025",
          quote:
            "La formation m'a donné confiance et des compétences concrètes. J'ai trouvé mon premier emploi trois semaines après la sortie.",
          photoUrl: null,
          videoUrl: null,
          displayOrder: 1,
        },
      },
      {
        status: "published",
        fields: {
          fullName: "Mohamed Ould Cheikh",
          position: "Data analyst, promo 2024",
          quote:
            "Les projets réels et l'accompagnement individuel ont fait la différence. Aujourd'hui, je travaille dans une entreprise partenaire.",
          photoUrl: null,
          videoUrl: null,
          displayOrder: 2,
        },
      },
      {
        status: "published",
        fields: {
          fullName: "Fatimetou Mint Ahmed",
          position: "Chargée de projet numérique",
          quote:
            "J'ai découvert le numérique à la Fabrique, puis j'ai poursuivi en alternance. Un vrai parcours d'émancipation.",
          photoUrl: null,
          videoUrl: null,
          displayOrder: 3,
        },
      },
      {
        status: "draft",
        fields: {
          fullName: "Sidi Mohamed Ould Ely",
          position: "Alumni 2026",
          quote: "Témoignage en cours de relecture.",
          photoUrl: null,
          videoUrl: null,
          displayOrder: 4,
        },
      },
    ],

    partners: [
      {
        status: "published",
        fields: {
          name: "Ministère de la Transformation numérique",
          logoUrl: null,
          websiteUrl: null,
          category: "institutional",
          description: "Partenaire institutionnel du programme et des politiques de formation numérique.",
          isFeatured: true,
          displayOrder: 1,
        },
      },
      {
        status: "published",
        fields: {
          name: "Mauritel",
          logoUrl: null,
          websiteUrl: "https://mauritel.mr",
          category: "funder",
          description: "Soutien financier et technique des programmes de formation.",
          isFeatured: true,
          displayOrder: 2,
        },
      },
      {
        status: "published",
        fields: {
          name: "Université de Nouakchott",
          logoUrl: null,
          websiteUrl: "https://univ-nkc.mr",
          category: "pedagogical",
          description: "Partenaire pédagogique pour l'accueil et l'orientation des apprenants.",
          isFeatured: true,
          displayOrder: 3,
        },
      },
      {
        status: "published",
        fields: {
          name: "Tech Hub Sahara",
          logoUrl: null,
          websiteUrl: null,
          category: "recruiter",
          description: "Entreprise partenaire qui accueille des stagiaires et recrute des alumni.",
          isFeatured: false,
          displayOrder: 4,
        },
      },
      {
        status: "draft",
        fields: {
          name: "Chambre de commerce de Nouakchott",
          logoUrl: null,
          websiteUrl: null,
          category: "social_impact",
          description: "Partenariat en cours de finalisation.",
          isFeatured: false,
          displayOrder: 5,
        },
      },
    ],

    jobOffers: [
      {
        status: "published",
        fields: {
          title: "Formateur·rice en développement web",
          summary: "Accompagnez une promotion de développeurs web dans leur montée en compétences.",
          description:
            "Vous animerez les modules de développement front-end et back-end, suivrez les projets et contribuerez à l'évaluation des apprenants.",
          contractType: "cdi",
          location: "Nouakchott",
          duration: "12 mois renouvelable",
          startsOn: day(15),
          deadline: day(30),
          imageUrl: null,
          missions: [
            "Animer les modules techniques",
            "Suivre les projets des apprenants",
            "Participer aux évaluations",
          ],
          profile: ["Expérience en développement web", "Goût pour la pédagogie", "Capacité à travailler en équipe"],
          skills: ["JavaScript", "React", "Node.js", "Pédagogie"],
        },
      },
      {
        status: "draft",
        fields: {
          title: "Chargé·e de projet numérique",
          summary: "Coordonnez les projets numériques et les partenariats de la Fabrique.",
          description: "Fiche de poste en cours de validation.",
          contractType: "cdd",
          location: "Nouakchott",
          duration: "8 mois",
          startsOn: null,
          deadline: day(60),
          imageUrl: null,
          missions: [
            "Coordonner les projets numériques de la Fabrique",
            "Animer les partenariats et le suivi des bénéficiaires",
          ],
          profile: ["Expérience en gestion de projet", "Goût pour le numérique et la formation"],
          skills: [],
        },
      },
    ],
  };
}
