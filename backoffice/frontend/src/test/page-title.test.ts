import { describe, expect, it } from "vitest";

import { COLLECTIONS } from "@/lib/collections";
import { pageTitleForPath } from "@/lib/page-title";

const SUFFIX = "— Back-office Simplon Mauritanie";

describe("pageTitleForPath", () => {
  it.each([
    ["/", "Tableau de bord"],
    ["/connexion", "Connexion"],
    ["/mot-de-passe-oublie", "Mot de passe oublié"],
    ["/reinitialisation", "Nouveau mot de passe"],
    ["/activation", "Activation du compte"],
    ["/pages", "Pages et sections"],
    ["/pages/accueil/hero", "Modifier une section"],
    ["/categories", "Catégories de formations"],
    ["/contenus/formations", "Formations"],
    ["/contenus/formations/nouveau", "Nouveau : formation"],
    ["/contenus/formations/0a1b2c3d-0000-4000-8000-000000000001", "Modifier une formation"],
    ["/contenus/projets/0a1b2c3d-0000-4000-8000-000000000001", "Modifier un projet"],
    ["/demandes", "Boîte de réception"],
    ["/demandes/statistiques", "Statistiques des demandes"],
    ["/demandes/0a1b2c3d-0000-4000-8000-000000000001", "Détail d’une demande"],
    ["/audience/newsletter", "Abonnés à la newsletter"],
    ["/audience/cookies", "Consentements aux cookies"],
    ["/equipe", "Équipe"],
    ["/journal", "Journal d’activité"],
    ["/profil", "Mon profil"],
    ["/equipe/", "Équipe"],
    ["/contenus/inconnue", "Page introuvable"],
    ["/nimporte-quoi", "Page introuvable"],
    ["/pages/accueil", "Page introuvable"],
  ])("%s → « %s — Back-office Simplon Mauritanie »", (pathname, screen) => {
    expect(pageTitleForPath(pathname)).toBe(`${screen} ${SUFFIX}`);
  });

  it("donne à chaque collection le titre de sa liste, de sa création et de sa modification", () => {
    for (const collection of COLLECTIONS) {
      expect(pageTitleForPath(`/contenus/${collection.key}`)).toBe(`${collection.label} ${SUFFIX}`);
      expect(pageTitleForPath(`/contenus/${collection.key}/nouveau`)).toBe(
        `Nouveau : ${collection.singular} ${SUFFIX}`,
      );
      expect(pageTitleForPath(`/contenus/${collection.key}/un-identifiant`)).toBe(
        `Modifier ${collection.article} ${collection.singular} ${SUFFIX}`,
      );
    }
  });

  it("suit le titre affiché quand la boîte de réception montre la corbeille", () => {
    expect(pageTitleForPath("/demandes", "?trashed=true")).toBe(`Corbeille ${SUFFIX}`);
    expect(pageTitleForPath("/demandes", "?trashed=false")).toBe(`Boîte de réception ${SUFFIX}`);
    expect(pageTitleForPath("/demandes", "?kind=contact&page=2")).toBe(
      `Boîte de réception ${SUFFIX}`,
    );
  });
});
