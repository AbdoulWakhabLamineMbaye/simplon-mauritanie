// Navigation du site : une seule déclaration, partagée par l'en-tête, le menu mobile, le pied de page et le
// plan du site. Les pages reprennent l'organisation du site de Simplon Sénégal.

export interface NavLink {
  to: string;
  label: string;
  /** Mis en valeur dans le menu (pulsation), comme « Rentrées » au Sénégal. */
  highlight?: boolean;
}

export const MAIN_NAV: NavLink[] = [
  { to: "/la-fabrique", label: "La Fabrique" },
  { to: "/formations", label: "Formations" },
  { to: "/partenariats", label: "Partenariats" },
  { to: "/nos-solutions", label: "Nos solutions" },
  { to: "/rentrees", label: "Rentrées", highlight: true },
];

export const SECONDARY_NAV: NavLink[] = [
  { to: "/projets", label: "Projets" },
  { to: "/actualites", label: "Actualités" },
  { to: "/mediatheque", label: "Médiathèque" },
  { to: "/la-fabrique/offres", label: "Nous rejoindre" },
  { to: "/faq", label: "FAQ" },
];

/**
 * Colonnes du pied de page. Chaque page de `MAIN_NAV` et `SECONDARY_NAV` y garde un lien : sur ordinateur,
 * l'en-tête n'affiche que `MAIN_NAV`, et le pied de page est le seul accès global aux autres pages.
 */
export const FOOTER_NAV: readonly { id: string; title: string; links: readonly NavLink[] }[] = [
  {
    id: "footer-liens",
    title: "Liens rapides",
    links: [{ to: "/", label: "Accueil" }, ...MAIN_NAV],
  },
  {
    id: "footer-ressources",
    title: "Ressources",
    links: [...SECONDARY_NAV, { to: "/contact", label: "Contact" }],
  },
];

export const LEGAL_NAV: NavLink[] = [
  { to: "/mentions-legales", label: "Mentions légales" },
  { to: "/politique-de-confidentialite", label: "Confidentialité" },
];

/** Pages fixes publiées dans le plan du site. */
export const STATIC_PATHS = [
  "/",
  ...MAIN_NAV.map((link) => link.to),
  ...SECONDARY_NAV.map((link) => link.to),
  "/la-fabrique/candidature-spontanee",
  "/candidater",
  "/partenariats/demande",
  "/contact",
  ...LEGAL_NAV.map((link) => link.to),
];
