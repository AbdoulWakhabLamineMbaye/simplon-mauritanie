import { describe, expect, it } from "vitest";

import { Route as CookiesRoute } from "@/routes/_app.audience.cookies";
import { Route as NewsletterRoute } from "@/routes/_app.audience.newsletter";
import { Route as CategoriesRoute } from "@/routes/_app.categories";
import { Route as CollectionRoute } from "@/routes/_app.contenus.$collection.index";
import { Route as InboxRoute } from "@/routes/_app.demandes.index";
import { Route as InboxStatsRoute } from "@/routes/_app.demandes.statistiques";
import { Route as TeamRoute } from "@/routes/_app.equipe";
import { Route as JournalRoute } from "@/routes/_app.journal";
import { Route as ConnexionRoute } from "@/routes/connexion";

function validate(route: unknown, search: Record<string, unknown>) {
  const options = (
    route as { options: { validateSearch: (s: Record<string, unknown>) => unknown } }
  ).options;
  return options.validateSearch(search);
}

describe("lecture des filtres depuis l'adresse (validateSearch)", () => {
  it("demandes : conserve les filtres valides et ignore le reste", () => {
    expect(
      validate(InboxRoute, {
        kind: "contact",
        status: "new",
        search: "aminata",
        unread: "true",
        trashed: true,
        page: "2",
      }),
    ).toEqual({
      kind: "contact",
      status: "new",
      search: "aminata",
      unread: true,
      trashed: true,
      page: 2,
    });

    expect(
      validate(InboxRoute, {
        kind: "inconnu",
        status: "",
        search: "   ",
        unread: "false",
        page: "1",
      }),
    ).toEqual({});
  });

  it("statistiques des demandes : ne garde qu'un type connu", () => {
    expect(validate(InboxStatsRoute, { kind: "training_application" })).toEqual({
      kind: "training_application",
    });
    expect(validate(InboxStatsRoute, { kind: "autre" })).toEqual({});
  });

  it("collections : conserve la recherche, le statut et la page", () => {
    expect(validate(CollectionRoute, { search: "dev", status: "published", page: "3" })).toEqual({
      search: "dev",
      status: "published",
      page: 3,
    });
    expect(validate(CollectionRoute, { status: "archived", page: 0 })).toEqual({});
  });

  it("journal : conserve l'action connue et la page", () => {
    expect(validate(JournalRoute, { action: "login", page: "4" })).toEqual({
      action: "login",
      page: 4,
    });
    expect(validate(JournalRoute, { action: "inconnue", page: "1" })).toEqual({});
  });

  it("newsletter : conserve la recherche", () => {
    expect(validate(NewsletterRoute, { search: "alice" })).toEqual({ search: "alice" });
    expect(validate(NewsletterRoute, { search: "   " })).toEqual({});
  });

  it("cookies : conserve la recherche de version", () => {
    expect(validate(CookiesRoute, { search: "v2" })).toEqual({ search: "v2" });
    expect(validate(CookiesRoute, { search: "" })).toEqual({});
  });

  it("équipe : conserve la recherche", () => {
    expect(validate(TeamRoute, { search: "marie" })).toEqual({ search: "marie" });
    expect(validate(TeamRoute, {})).toEqual({});
  });

  it("connexion : conserve la redirection et les motifs d'erreur Google connus", () => {
    expect(validate(ConnexionRoute, { redirect: "/demandes", error: "google-account" })).toEqual({
      redirect: "/demandes",
      error: "google-account",
    });
    expect(validate(ConnexionRoute, { error: "google-rate" })).toEqual({ error: "google-rate" });
    expect(validate(ConnexionRoute, { error: "autre-chose" })).toEqual({});
  });

  it("catégories : conserve la recherche", () => {
    expect(validate(CategoriesRoute, { search: "numérique" })).toEqual({ search: "numérique" });
    expect(validate(CategoriesRoute, { search: 12 })).toEqual({});
  });
});
