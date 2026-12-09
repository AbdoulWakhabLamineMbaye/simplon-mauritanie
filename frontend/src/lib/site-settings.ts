import { useRouterState } from "@tanstack/react-router";

import type { PublicPage } from "@/lib/api/types";
import { filled } from "@/lib/content";

/**
 * Paramètres communs à toutes les pages (page « global » du back-office) : identité, en-tête, pied de page,
 * newsletter, bandeau « Contactez-nous », cookies et référencement. Chargés une fois par la route racine.
 */
export interface SiteSettings {
  identity: { siteName: string; tagline: string; logoUrl: string; logoInverseUrl: string };
  header: { ctaLabel: string; ctaUrl: string; announcementText: string; announcementUrl: string };
  footer: {
    description: string;
    address: string;
    phone: string;
    phoneSecondary: string;
    email: string;
    openingHours: string;
    copyright: string;
    socials: { network: string; url: string }[];
  };
  newsletter: {
    eyebrow: string;
    title: string;
    description: string;
    buttonLabel: string;
    placeholder: string;
    imageUrl: string;
    /** « Vous avez une question ? » et son lien, sous le formulaire. */
    questionText: string;
    questionLabel: string;
    questionUrl: string;
  };
  contactCta: {
    eyebrow: string;
    title: string;
    description: string;
    ctaLabel: string;
    ctaUrl: string;
    imageUrl: string;
  };
  cookies: {
    title: string;
    description: string;
    acceptLabel: string;
    refuseLabel: string;
    customizeLabel: string;
    policyLabel: string;
    policyUrl: string;
    version: string;
  };
  seo: { defaultTitle: string; defaultDescription: string; shareImageUrl: string };
}

// Valeurs de repli : le site reste présentable même si l'API est injoignable ou la base vide.
export const DEFAULT_SETTINGS: SiteSettings = {
  identity: { siteName: "Simplon Mauritanie", tagline: "", logoUrl: "", logoInverseUrl: "" },
  header: {
    ctaLabel: "Candidater",
    ctaUrl: "/rentrees",
    announcementText: "",
    announcementUrl: "",
  },
  footer: {
    description: "Formations gratuites et inclusives aux métiers du numérique.",
    address: "Nouakchott, Mauritanie",
    phone: "",
    phoneSecondary: "",
    email: "",
    openingHours: "",
    copyright: "© Simplon Mauritanie",
    socials: [],
  },
  newsletter: {
    eyebrow: "",
    title: "Abonnez-vous à notre newsletter",
    description: "Recevez nos rentrées, nos événements et nos opportunités.",
    buttonLabel: "Je m'abonne",
    placeholder: "Votre adresse e-mail",
    imageUrl: "",
    questionText: "",
    questionLabel: "",
    questionUrl: "",
  },
  contactCta: {
    eyebrow: "",
    title: "Parlons de votre projet",
    description: "",
    ctaLabel: "Nous contacter",
    ctaUrl: "/contact",
    imageUrl: "",
  },
  cookies: {
    title: "Ce site utilise des cookies",
    description: "Nous mesurons l'audience du site pour l'améliorer. Acceptez-vous ces cookies ?",
    acceptLabel: "Accepter",
    refuseLabel: "Refuser",
    customizeLabel: "Personnaliser",
    policyLabel: "Politique de confidentialité",
    policyUrl: "/politique-de-confidentialite",
    version: "1",
  },
  seo: {
    defaultTitle: "Simplon Mauritanie — Formations aux métiers du numérique",
    defaultDescription:
      "Formations gratuites et inclusives aux métiers du numérique en Mauritanie.",
    shareImageUrl: "",
  },
};

/** Fusionne le contenu publié avec les valeurs de repli, champ par champ (un champ vide garde le repli). */
export function toSiteSettings(page: PublicPage | null): SiteSettings {
  const merged = structuredClone(DEFAULT_SETTINGS) as unknown as Record<
    string,
    Record<string, unknown>
  >;
  for (const [key, defaults] of Object.entries(merged)) {
    const section = page?.sections[key];
    if (!section) continue;
    for (const [field, value] of Object.entries(section)) {
      if (Array.isArray(value) || typeof value === "number" || filled(value))
        defaults[field] = value;
      else if (!(field in defaults)) defaults[field] = value;
    }
  }
  return merged as unknown as SiteSettings;
}

/** Paramètres du site, chargés par la route racine. */
export function useSiteSettings(): SiteSettings {
  return useRouterState({
    select: (state) => {
      const root = state.matches.find((match) => match.routeId === "__root__");
      return (
        (root?.loaderData as { settings?: SiteSettings } | undefined)?.settings ?? DEFAULT_SETTINGS
      );
    },
  });
}
