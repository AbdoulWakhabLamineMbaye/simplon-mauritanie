import type { SectionContent } from "../../../domain/entities/sections/PageSection.js";

/**
 * Contenu initial de chaque section du catalogue (SectionCatalog.ts), inséré par `npm run db:seed` si la section
 * n'existe pas encore : un contenu modifié dans le back-office n'est jamais écrasé. Les textes sont des
 * propositions à relire par l'équipe ; les coordonnées sont à compléter. Le test sectionDefaults.test.ts
 * vérifie que chaque section du catalogue a un contenu initial valide.
 */
export const SECTION_DEFAULTS: Record<string, Record<string, SectionContent>> = {
  global: {
    identity: {
      siteName: "Simplon Mauritanie",
      tagline: "Des formations numériques inclusives pour révéler les talents de Mauritanie.",
    },
    header: { ctaLabel: "Candidater", ctaUrl: "/rentrees" },
    footer: {
      description:
        "Simplon Mauritanie forme gratuitement aux métiers du numérique et accompagne les apprenant·es vers l'emploi.",
      address: "Nouakchott, Mauritanie",
      openingHours: "Du lundi au vendredi, de 8 h 30 à 17 h 30",
      copyright: "© Simplon Mauritanie — Tous droits réservés",
      socials: [],
    },
    newsletter: {
      title: "Abonnez-vous à notre newsletter",
      description: "Recevez nos rentrées, nos événements et nos opportunités dans le numérique.",
      buttonLabel: "S'abonner",
      placeholder: "Adresse e-mail",
      questionText: "Vous avez une question ?",
      questionLabel: "Nous écrire",
      questionUrl: "/contact",
    },
    contactCta: {
      eyebrow: "Une question ?",
      title: "Parlons de votre projet",
      description: "Apprenant·e, entreprise ou institution : notre équipe vous répond.",
      ctaLabel: "Contactez notre équipe",
      ctaUrl: "/contact",
    },
    cookies: {
      title: "Simplon Mauritanie utilise des cookies",
      description:
        "Nous utilisons des cookies pour mesurer l'audience du site et améliorer votre expérience. Vous pouvez les accepter, les refuser ou choisir.",
      acceptLabel: "Tout accepter",
      refuseLabel: "Tout refuser",
      customizeLabel: "Personnaliser",
      policyLabel: "Politique de confidentialité",
      policyUrl: "/politique-de-confidentialite",
      version: "2026-11",
    },
    seo: {
      defaultTitle: "Simplon Mauritanie — Formations aux métiers du numérique",
      defaultDescription:
        "Formations gratuites et inclusives aux métiers du numérique en Mauritanie : développement web, data, cybersécurité.",
    },
  },

  home: {
    hero: {
      eyebrow: "Fabrique numérique et inclusive",
      title: "Le numérique, un métier pour toutes et tous",
      highlight: "toutes et tous",
      description:
        "Simplon Mauritanie forme gratuitement les jeunes et les personnes en reconversion aux métiers du numérique, et les accompagne jusqu'à l'emploi.",
      primaryCtaLabel: "Voir les rentrées",
      primaryCtaUrl: "/rentrees",
      secondaryCtaLabel: "Nos formations",
      secondaryCtaUrl: "/formations",
      images: [],
    },
    about: {
      eyebrow: "",
      title: "Rejoignez la communauté Simplon Mauritanie",
      description: "Des formations inclusives accessibles à tous. Candidatures ouvertes pour nos prochaines promotions.",
      rings: [
        { value: 0, label: "Taux de satisfaction", text: "de nos apprenant·es" },
        { value: 0, label: "Taux d'insertion professionnelle", text: "Dans nos promotions" },
      ],
      quote: "Des talents numériques prêts à l'emploi.",
      imageUrl: "",
      image2Url: "",
      image3Url: "",
      badge: "",
      highlights: [
        { icon: "graduation-cap", title: "Formations gratuites", text: "Des parcours intensifs ouverts à tous les profils motivés." },
        { icon: "users", title: "Pédagogie active", text: "On apprend en faisant, en équipe, sur des projets concrets." },
        { icon: "briefcase", title: "Vers l'emploi", text: "Un accompagnement personnalisé jusqu'à l'insertion professionnelle." },
      ],
      ctaLabel: "Recrutez nos profils",
      ctaUrl: "/partenariats/demande?engagement=recruitment",
    },
    trainings: {
      eyebrow: "Nos formations",
      title: "Des parcours pour se former aux métiers qui recrutent",
      description: "Développement, data, cybersécurité, design : choisissez la formation qui vous ressemble.",
      ctaLabel: "Toutes les formations",
      ctaUrl: "/formations",
    },
    impact: {
      eyebrow: "Notre impact",
      title: "Notre impact en Mauritanie",
      description: "Formations tech, impact réel, avenir numérique.",
      figures: [
        { value: 0, suffix: "%", label: "Pourcentage de femmes formées", icon: "" },
        { value: 0, suffix: "%", label: "Minimum de femmes dans nos cohortes", icon: "" },
      ],
      imageUrl: "",
      reportTitle: "Découvrez notre impact !",
      reportImageUrl: "",
      reportUrl: "",
      reportLabel: "Télécharger notre impact",
    },
    recruitment: {
      eyebrow: "Entreprises",
      title: "Recrutez nos talents",
      description: "Nos apprenant·es sont formé·es aux compétences recherchées par les entreprises mauritaniennes.",
      steps: [
        { title: "Exprimez votre besoin", text: "Profils, compétences, type de contrat." },
        { title: "Rencontrez nos talents", text: "Nous vous présentons des candidat·es adapté·es." },
        { title: "Recrutez", text: "Stage, alternance, CDD ou CDI : nous vous accompagnons." },
      ],
      ctaLabel: "Devenir partenaire recruteur",
      ctaUrl: "/partenariats/demande?engagement=recruitment",
    },
    testimonials: {
      eyebrow: "Découvrez les témoignages de nos apprenant·es et partenaires",
      title: "Ils se sont engagés à nos côtés",
      description: "",
      imageUrl: "",
    },
    projects: {
      eyebrow: "Nos projets",
      title: "Projets en vitrine",
      description: "Menés avec nos partenaires pour l'inclusion numérique en Mauritanie.",
      ctaLabel: "Voir plus de projets",
      ctaUrl: "/projets",
    },
    news: {
      eyebrow: "",
      title: "Actualités Simplon Mauritanie",
      description: "",
      ctaLabel: "Voir plus",
      ctaUrl: "/actualites",
    },
    media: {
      eyebrow: "Médiathèque",
      title: "En images et dans la presse",
      description: "",
      ctaLabel: "Voir la médiathèque",
      ctaUrl: "/mediatheque",
      galleryTitle: "Galerie",
      pressTitle: "Pressbook",
    },
    partners: {
      eyebrow: "",
      title: "Nos partenaires",
      description:
        "Simplon Mauritanie collabore avec des entreprises et institutions de premier plan pour former les talents du numérique.",
      ctaLabel: "Devenir partenaire",
      ctaUrl: "/partenariats/demande",
    },
    partnerCta: {
      eyebrow: "Partenariats",
      title: "Construisons ensemble le numérique inclusif",
      description: "Recrutement, mécénat, co-construction de parcours : il existe mille façons de s'engager.",
      ctaLabel: "Devenir partenaire",
      ctaUrl: "/partenariats/demande",
    },
  },

  fabrique: {
    hero: {
      eyebrow: "La Fabrique",
      title: "Apprendre autrement, réussir ensemble",
      description: "Une école du numérique ouverte, solidaire et tournée vers l'emploi.",
      ctaLabel: "Voir les offres d'emploi",
      ctaUrl: "/la-fabrique/offres",
    },
    story: {
      eyebrow: "Notre histoire",
      title: "Simplon Mauritanie",
      description: "Texte de présentation à rédiger par l'équipe.",
    },
    pedagogy: {
      eyebrow: "Notre pédagogie",
      title: "Apprendre en faisant",
      description: "Une pédagogie active, par projets, qui place l'apprenant·e au centre.",
      items: [
        { icon: "puzzle", title: "Par projets", text: "Des projets concrets, proches des situations professionnelles.", imageUrl: "" },
        { icon: "users", title: "En équipe", text: "L'entraide et le travail collaboratif au quotidien.", imageUrl: "" },
        { icon: "target", title: "Par compétences", text: "Des référentiels métiers reconnus et certifiants.", imageUrl: "" },
      ],
    },
    values: {
      eyebrow: "Nos valeurs",
      title: "Ce qui nous anime",
      description: "",
      items: [
        { icon: "heart-handshake", title: "Inclusion", text: "Le numérique doit être accessible à toutes et tous." },
        { icon: "sparkles", title: "Exigence", text: "Des formations de qualité, reconnues par les employeurs." },
        { icon: "handshake", title: "Solidarité", text: "Une communauté qui s'entraide, avant, pendant et après la formation." },
      ],
    },
    figures: {
      title: "Notre impact en chiffres",
      highlight: "en chiffres",
      figures: [],
      reportTitle: "Découvrez notre rapport d'impact",
      reportLabel: "Télécharger notre rapport d'impact",
      closing: "Chaque chiffre raconte une trajectoire : celle d'apprenantes et d'apprenants qui ont trouvé leur place dans le numérique.",
      ctaLabel: "Contactez-nous",
      ctaUrl: "/contact",
    },
    recruitment: {
      eyebrow: "Recrutement",
      title: "Comment rejoindre une formation ?",
      description: "Aucun diplôme n'est exigé : nous recrutons sur la motivation.",
      steps: [
        { title: "Candidature en ligne", text: "Vous remplissez le formulaire de la rentrée qui vous intéresse." },
        { title: "Tests et ateliers", text: "Vous découvrez le code et la pédagogie lors d'ateliers." },
        { title: "Entretien de motivation", text: "Nous échangeons sur votre projet professionnel." },
      ],
    },
    jobs: {
      eyebrow: "Nous rejoindre",
      title: "Offres d'emploi et de stage",
      description: "Rejoignez l'équipe de Simplon Mauritanie.",
      spontaneousTitle: "Aucune offre ne vous correspond ?",
      spontaneousText: "Envoyez-nous une candidature spontanée : nous la conservons avec soin.",
    },
    spontaneous: {
      eyebrow: "La Fabrique Simplon Mauritanie",
      title: "Candidature spontanée",
      description: "Rejoignez l'équipe de Simplon Mauritanie en nous envoyant votre candidature.",
      steps: [
        { title: "Vos informations", text: "Nom complet, e-mail, téléphone et adresse." },
        { title: "Votre CV", text: "Au format PDF, 2 Mo maximum." },
        { title: "Notre réponse", text: "Nous étudions votre profil et revenons vers vous sous 15 jours." },
      ],
      successMessage: "Votre candidature spontanée est bien enregistrée. Merci de votre intérêt !",
    },
  },

  trainings: {
    hero: {
      eyebrow: "Formations",
      title: "Formez-vous aux métiers du numérique",
      description: "Des formations intensives, gratuites et certifiantes.",
    },
    stats: { eyebrow: "Résultats", title: "Nos formations en chiffres", description: "", figures: [] },
    process: {
      eyebrow: "Candidater",
      title: "Comment candidater ?",
      description: "",
      steps: [
        { title: "Choisissez une rentrée", text: "Consultez les rentrées ouvertes sur la page « Rentrées »." },
        { title: "Remplissez le formulaire", text: "Quelques minutes suffisent." },
        { title: "Participez au recrutement", text: "Nous vous contactons pour la suite." },
      ],
    },
    faq: { eyebrow: "FAQ", title: "Vos questions sur les formations", description: "" },
  },

  intakes: {
    hero: {
      eyebrow: "Rentrées",
      title: "Les prochaines rentrées",
      description: "Candidatez à une formation : les places sont limitées.",
    },
    open: { eyebrow: "Nos rentrées", title: "Formations à venir", description: "Découvrez nos formations à venir." },
    ongoing: { eyebrow: "Nos sessions", title: "Sessions en cours", description: "Découvrez nos formations actuelles." },
    form: {
      eyebrow: "Candidature",
      title: "Je candidate",
      description: "Tous les champs marqués d'un astérisque sont obligatoires.",
      stepIntro1: "La formation visée et vos coordonnées, pour que nous puissions vous recontacter.",
      stepIntro2: "Votre situation actuelle, votre parcours et votre disponibilité.",
      stepIntro3: "Ce qui vous motive et votre projet après la formation.",
      successMessage: "Votre candidature est bien enregistrée. Vous allez recevoir un e-mail de confirmation.",
    },
    apply: {
      eyebrow: "Candidature",
      title: "Rejoignez une formation Simplon Mauritanie",
      description: "Des formations gratuites et certifiantes aux métiers du numérique, ouvertes à toutes et tous.",
      steps: [
        { title: "Votre formation", text: "Choisissez une rentrée ouverte, ou la formation qui vous intéresse." },
        { title: "Votre profil", text: "Vos coordonnées, votre parcours et votre disponibilité." },
        { title: "Votre motivation", text: "Votre projet en quelques lignes. Nous vous répondons par e-mail." },
      ],
    },
    faq: { eyebrow: "FAQ", title: "Vos questions sur les rentrées", description: "" },
  },

  partnerships: {
    hero: {
      eyebrow: "Simplon Mauritanie",
      title: "Partenariats",
      description: "Entreprises, institutions, fondations : construisons ensemble.",
    },
    network: {
      eyebrow: "Partenariats & impact",
      title: "Rejoignez notre réseau d'entreprises",
      description:
        "Ensemble, agissons pour un numérique inclusif et créateur d'emplois en Mauritanie. Rejoignez notre réseau de partenaires engagés et co-construisez avec Simplon l'avenir des talents tech.",
      imageUrl: "",
      image2Url: "",
      image3Url: "",
      cards: [
        { icon: "graduation-cap", title: "Formation", text: "Participez à la formation et au recrutement de talents tech qualifiés." },
        { icon: "user-check", title: "Recrutement", text: "Accédez à des talents formés aux compétences dont vous avez besoin." },
      ],
      ctaLabel: "Nous rejoindre",
      ctaUrl: "/partenariats/demande",
    },
    solidarity: {
      eyebrow: "Engagement solidaire",
      title: "Agissez concrètement pour un numérique inclusif",
      description: "",
      cards: [
        { icon: "lightbulb", title: "Financer une formation", text: "Soutien direct aux apprenant·es pour leur permettre d'accéder à une formation de qualité." },
        { icon: "lightbulb", title: "Co-financer un projet à impact", text: "Appui ponctuel sur des projets tech citoyens et innovants à fort impact social." },
        { icon: "heart-handshake", title: "Soutenir un programme durable", text: "Vision long terme, engagement RSE structurant pour un impact durable." },
      ],
    },
    fabriques: {
      eyebrow: "",
      title: "Implantez une fabrique numérique à votre image",
      description: "",
      cards: [
        { icon: "building", title: "Créer une fabrique avec Simplon", text: "Bénéficiez de notre expertise pour concevoir, lancer et piloter votre fabrique numérique clé en main." },
        { icon: "rocket", title: "Implanter une fabrique en autonomie", text: "Portez votre propre fabrique tout en profitant de notre accompagnement méthodologique et technique." },
        { icon: "sparkles", title: "Transformer un existant en fabrique", text: "Modernisez votre centre de formation avec notre méthodologie labellisée Fabrique Numérique." },
      ],
    },
    partners: {
      eyebrow: "Notre réseau de partenaires",
      title: "Former. Insérer. Collaborer. Impacter.",
      description: "Découvrez les partenaires qui nous accompagnent dans notre mission de former et insérer les talents du numérique.",
      groups: [
        {
          category: "recruiter",
          title: "Ils recrutent nos talents formés aux métiers du numérique",
          text: "De nombreuses entreprises font confiance à nos talents pour répondre à leurs besoins en compétences numériques. Nos alumni, formés aux réalités du terrain, intègrent rapidement les équipes.",
        },
        {
          category: "pedagogical",
          title: "Ils co-construisent des parcours pédagogiques ancrés dans la réalité",
          text: "Nos partenaires s'impliquent à nos côtés pour renforcer l'impact de nos formations : mentorat, ateliers et interventions, pour une pédagogie connectée au monde professionnel.",
        },
        {
          category: "social_impact",
          title: "Ils soutiennent durablement nos programmes à fort impact social",
          text: "Grands groupes, PME, startups, ONG ou collectivités : en co-finançant des programmes inclusifs ou en soutenant des projets tech solidaires, ils contribuent à un numérique plus accessible et responsable.",
        },
      ],
    },
    form: {
      eyebrow: "Partenariats",
      title: "Devenez partenaire de Simplon Mauritanie",
      description: "Rejoignez notre réseau et participez à la transformation numérique inclusive.",
      steps: [
        { title: "Votre engagement", text: "Recruter un talent, devenir partenaire pédagogique, financer des programmes ou créer une fabrique." },
        { title: "Vos coordonnées", text: "Votre structure et la personne à contacter." },
        { title: "Votre projet", text: "Quelques précisions sur vos besoins. Nous vous recontactons sous 48 h." },
      ],
      successMessage: "Votre demande est bien enregistrée. Notre équipe partenariats vous contactera rapidement.",
    },
    faq: { eyebrow: "FAQ", title: "Vos questions sur les partenariats", description: "" },
  },

  solutions: {
    hero: {
      eyebrow: "Nos solutions",
      title: "Des solutions numériques pour les organisations",
      description: "Formation des équipes, accompagnement, projets sur mesure.",
      ctaLabel: "Nous contacter",
      ctaUrl: "/contact",
    },
    services: {
      eyebrow: "Simplon Solutions",
      title: "Des solutions numériques qui garantissent l'atteinte de vos objectifs.",
      description:
        "Simplon Solutions est l'agence IT et de marketing digital de Simplon. Nous concevons et réalisons vos stratégies digitales, vos projets web, mobiles, data, cybersécurité ou de transformation numérique, tout en formant les talents locaux sur des cas concrets.",
      imageUrl: "",
      logoUrl: "",
      logoCaption: "Agence IT & marketing digital de Simplon",
      items: [
        { icon: "", title: "Développement web", text: "", linkUrl: "" },
        { icon: "", title: "UX/UI design", text: "", linkUrl: "" },
        { icon: "", title: "Analyse de données & IA", text: "", linkUrl: "" },
        { icon: "", title: "Marketing digital", text: "", linkUrl: "" },
      ],
      ctaLabel: "Voir nos réalisations",
      ctaUrl: "https://www.simplonsolution.com/",
    },
    business: {
      eyebrow: "Simpl'IA",
      title: "De l'IA, simplement.",
      description:
        "Simpl'IA est l'agence de Simplon spécialisée en IA générative et un organisme de formation : formations, audit et conseil, conférences et accompagnement pour mettre l'intelligence artificielle au service de vos équipes.",
      imageUrl: "",
      logoUrl: "",
      logoCaption: "Formations, audit et conseil en IA générative",
      linkLabel: "Découvrir Simpl'IA",
      linkUrl: "https://simplia.africa/",
      cards: [],
    },
    faq: { eyebrow: "", title: "Nos domaines de formation", description: "" },
    action: {
      eyebrow: "",
      title: "Passons à l'action",
      description:
        "Discutons ensemble de vos enjeux numériques et de la manière dont Simplon Mauritanie peut vous accompagner, tout en formant les talents qui feront le numérique de demain.",
      imageUrl: "",
      ctaLabel: "Contactez notre équipe",
      ctaUrl: "/contact",
    },
  },

  projects: { hero: { eyebrow: "Simplon Mauritanie", title: "Nos projets", description: "Des programmes à impact menés avec nos partenaires." } },
  news: { hero: { eyebrow: "Simplon Mauritanie", title: "Actualités", description: "Événements, cérémonies, annonces." } },
  media: {
    hero: { eyebrow: "Simplon Mauritanie", title: "Médiathèque", description: "Galerie photo et revue de presse." },
    gallery: {
      eyebrow: "En images",
      title: "Galerie",
      description: "Retour en images sur nos formations, événements et rencontres.",
    },
    press: {
      eyebrow: "Ils parlent de nous",
      title: "Revue de presse",
      description: "Ce que les médias disent de Simplon Mauritanie.",
    },
  },
  jobs: {
    hero: { eyebrow: "Simplon Mauritanie", title: "Nos offres et opportunités", description: "Les postes ouverts à Simplon Mauritanie." },
    empty: { title: "Aucune offre disponible", description: "Il n'y a actuellement aucune offre d'emploi active." },
  },
  faq: {
    hero: { eyebrow: "Simplon Mauritanie", title: "FAQ ?", description: "Les réponses à vos questions." },
    questions: {
      title: "Besoin d'aide ? On vous répond !",
      description: "Trouvez rapidement les réponses à vos questions les plus fréquentes sur nos formations et services.",
    },
  },

  contact: {
    hero: { eyebrow: "Contact", title: "Contactez-nous", description: "Une question ? Écrivez-nous, nous vous répondons." },
    form: {
      eyebrow: "Formulaire",
      title: "Écrivez-nous",
      description: "",
      formTitle: "Contactez-nous selon votre besoin",
      visualText: "Une équipe à votre écoute, pour vos projets numériques.",
      subjects: [
        { label: "Formations et rentrées" },
        { label: "Partenariat" },
        { label: "Presse" },
        { label: "Autre demande" },
      ],
      successMessage: "Votre message est bien envoyé. Nous vous répondrons dans les meilleurs délais.",
    },
    centres: {
      eyebrow: "Nos centres",
      title: "Où nous trouver",
      items: [{ name: "Simplon Mauritanie", address: "Adresse à compléter", city: "Nouakchott" }],
    },
  },

  legal: {
    notice: {
      title: "Mentions légales",
      content: "Éditeur du site, directeur de la publication, hébergeur : informations à compléter par l'équipe.",
    },
    privacy: {
      title: "Politique de confidentialité",
      content:
        "Les données transmises par les formulaires servent uniquement à traiter votre demande. Vous pouvez demander leur consultation ou leur suppression à tout moment. Texte complet à rédiger avec le référent données personnelles.",
    },
  },
};
