export const SITE_NAME = "Simplon Mauritanie";

// Adresse publique du site (ex. https://simplon.mr), sans barre finale. Elle sert à construire les adresses
// absolues attendues par les moteurs de recherche et les réseaux sociaux.
const SITE_URL = (import.meta.env["VITE_SITE_URL"] ?? "").replace(/\/+$/, "");

// Au-delà, Google tronque la description dans ses résultats.
const MAX_DESCRIPTION_LENGTH = 160;

/** Origine du site pour une réponse produite par le serveur : `VITE_SITE_URL`, sinon celle de la requête. */
export function siteOrigin(request: Request) {
  return SITE_URL || new URL(request.url).origin;
}

/** Adresse absolue d'un chemin du site, ou `null` tant que `VITE_SITE_URL` n'est pas renseignée. */
function absoluteUrl(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  return SITE_URL ? `${SITE_URL}${path}` : null;
}

function truncate(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= MAX_DESCRIPTION_LENGTH) return clean;
  return `${clean.slice(0, MAX_DESCRIPTION_LENGTH - 1).trimEnd()}…`;
}

type SeoInput = {
  title: string;
  description: string;
  /** Chemin de la page, ex. `/actualites` : il donne l'adresse canonique. */
  path: string;
  /** Image de partage : chemin du site ou adresse absolue. */
  image?: string | null | undefined;
  type?: "website" | "article";
  /** `true` pour une page que les moteurs de recherche ne doivent pas référencer. */
  noindex?: boolean;
};

/** Titre de page suivi du nom du site, sans le répéter s'il y figure déjà. */
export function pageTitle(title: string) {
  return title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`;
}

/** Balises `head` d'une page publique : titre, description, adresse canonique et aperçu de partage. */
export function seo({
  title,
  description,
  path,
  image,
  type = "website",
  noindex = false,
}: SeoInput) {
  const url = absoluteUrl(path);
  const imageUrl = image ? absoluteUrl(image) : null;
  const fullTitle = pageTitle(title);

  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: truncate(description) },
      ...(noindex ? [{ name: "robots", content: "noindex" }] : []),
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "fr_FR" },
      { property: "og:type", content: type },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: truncate(description) },
      ...(url ? [{ property: "og:url", content: url }] : []),
      ...(imageUrl ? [{ property: "og:image", content: imageUrl }] : []),
      { name: "twitter:card", content: imageUrl ? "summary_large_image" : "summary" },
      { name: "twitter:title", content: fullTitle },
      { name: "twitter:description", content: truncate(description) },
      ...(imageUrl ? [{ name: "twitter:image", content: imageUrl }] : []),
    ],
    links: url && !noindex ? [{ rel: "canonical", href: url }] : [],
  };
}
