import { findCollection } from "@/lib/collections";

/** Nom de l'application dans l'onglet du navigateur, après le titre de l'écran. */
export const APP_TITLE_SUFFIX = "Back-office Simplon Mauritanie";

/**
 * Titre de l'onglet pour un chemin du back-office : « Formations — Back-office Simplon Mauritanie ».
 *
 * Le libellé reprend le titre affiché à l'écran (`PageHeader`), sauf pour le tableau de bord
 * (son titre est un salut personnalisé) et les écrans de détail, où le libellé décrivant
 * l'action tient lieu de titre (« Modifier une formation », « Détail d’une demande »…).
 * Un chemin inconnu — ou une collection absente du catalogue — donne « Page introuvable ».
 */
export function pageTitleForPath(pathname: string, searchStr = ""): string {
  return `${screenTitleForPath(pathname, searchStr)} — ${APP_TITLE_SUFFIX}`;
}

function screenTitleForPath(pathname: string, searchStr: string): string {
  const segments = pathname.split("/").filter(Boolean);
  const [first, second, third] = segments;

  if (segments.length === 0) return "Tableau de bord";

  switch (first) {
    case "connexion":
      return segments.length === 1 ? "Connexion" : "Page introuvable";
    case "mot-de-passe-oublie":
      return segments.length === 1 ? "Mot de passe oublié" : "Page introuvable";
    case "reinitialisation":
      return segments.length === 1 ? "Nouveau mot de passe" : "Page introuvable";
    case "activation":
      return segments.length === 1 ? "Activation du compte" : "Page introuvable";
    case "pages":
      if (segments.length === 1) return "Pages et sections";
      if (segments.length === 3) return "Modifier une section";
      return "Page introuvable";
    case "categories":
      return segments.length === 1 ? "Catégories de formations" : "Page introuvable";
    case "contenus": {
      const collection = second ? findCollection(second) : undefined;
      if (!collection) return "Page introuvable";
      if (segments.length === 2) return collection.label;
      if (segments.length === 3) {
        return third === "nouveau"
          ? `Nouveau : ${collection.singular}`
          : `Modifier ${collection.article} ${collection.singular}`;
      }
      return "Page introuvable";
    }
    case "demandes":
      if (segments.length === 1) {
        return new URLSearchParams(searchStr).get("trashed") === "true"
          ? "Corbeille"
          : "Boîte de réception";
      }
      if (segments.length === 2) {
        return second === "statistiques" ? "Statistiques des demandes" : "Détail d’une demande";
      }
      return "Page introuvable";
    case "audience":
      if (segments.length === 2 && second === "newsletter") return "Abonnés à la newsletter";
      if (segments.length === 2 && second === "cookies") return "Consentements aux cookies";
      return "Page introuvable";
    case "equipe":
      return segments.length === 1 ? "Équipe" : "Page introuvable";
    case "journal":
      return segments.length === 1 ? "Journal d’activité" : "Page introuvable";
    case "profil":
      return segments.length === 1 ? "Mon profil" : "Page introuvable";
    default:
      return "Page introuvable";
  }
}
