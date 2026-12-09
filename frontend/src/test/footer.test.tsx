import { act, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CookieConsentBanner } from "@/components/layout/CookieConsentBanner";
import { Footer } from "@/components/layout/Footer";
import { stopAnalytics } from "@/lib/analytics";
import { readConsent, saveConsent } from "@/lib/cookie-consent";
import { MAIN_NAV, SECONDARY_NAV } from "@/lib/site";
import { DEFAULT_SETTINGS } from "@/lib/site-settings";

import { renderWithRouter } from "./render";

// Ni Google Analytics ni l'API pendant les tests : on vérifie seulement que la mesure est coupée.
vi.mock("@/lib/analytics", () => ({ startAnalytics: vi.fn(), stopAnalytics: vi.fn() }));
vi.mock("@/lib/api/public", () => ({ recordCookieConsent: vi.fn(() => Promise.resolve()) }));

const footer = {
  ...DEFAULT_SETTINGS.footer,
  address: "Tevragh Zeina, Nouakchott",
  phone: "+222 45 00 00 00",
  phoneSecondary: "+222 36 00 00 00",
  email: "contact@simplon.mr",
  copyright: "© Copyright 2026 - Simplon Mauritanie. Tous droits réservés",
  socials: [
    { network: "facebook", url: "https://facebook.com/simplon" },
    { network: "linkedin", url: "https://linkedin.com/company/simplon" },
  ],
};

describe("Footer", () => {
  afterEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("affiche les liens rapides, les ressources, la présentation, les réseaux, les coordonnées et le copyright", async () => {
    await renderWithRouter(<Footer />, {
      settings: { footer },
    });
    const pied = screen.getByRole("contentinfo");
    const liens = within(pied).getByRole("navigation", { name: "Liens rapides" });
    expect(
      within(liens)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/", "/la-fabrique", "/formations", "/partenariats", "/nos-solutions", "/rentrees"]);
    const ressources = within(pied).getByRole("navigation", { name: "Ressources" });
    expect(
      within(ressources)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual([
      "/projets",
      "/actualites",
      "/mediatheque",
      "/la-fabrique/offres",
      "/faq",
      "/contact",
    ]);
    expect(within(liens).getByRole("button", { name: "Paramètres cookies" })).toBeInTheDocument();

    const reseaux = within(pied).getByRole("list", { name: "Réseaux sociaux" });
    expect(within(reseaux).getAllByRole("link")).toHaveLength(2);

    expect(within(pied).getByText(footer.description)).toBeInTheDocument();
    expect(within(pied).getByText("Tevragh Zeina, Nouakchott")).toBeInTheDocument();
    expect(within(pied).getByRole("link", { name: "+222 36 00 00 00" })).toHaveAttribute(
      "href",
      "tel:+22236000000",
    );
    expect(within(pied).getByRole("link", { name: "contact@simplon.mr" })).toHaveAttribute(
      "href",
      "mailto:contact@simplon.mr",
    );
    expect(within(pied).getByText(footer.copyright)).toBeInTheDocument();
    expect(within(pied).getByRole("link", { name: /Mentions légales/i })).toBeInTheDocument();
  });

  it("rouvre le bandeau cookies sur le détail des choix déjà faits", async () => {
    saveConsent(DEFAULT_SETTINGS.cookies.version, { analytics: true, marketing: false });
    await renderWithRouter(
      <>
        <Footer />
        <CookieConsentBanner />
      </>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    act(() => fireEvent.click(screen.getByRole("button", { name: "Paramètres cookies" })));
    const bandeau = await screen.findByRole("dialog");
    const [mesure, tiers] = within(bandeau).getAllByRole("switch");
    expect(mesure).toBeChecked();
    expect(tiers).not.toBeChecked();
    expect(
      within(bandeau).getByRole("button", { name: "Enregistrer mes choix" }),
    ).toBeInTheDocument();
  });

  it("garde un lien vers chaque page de la navigation, seul accès sur ordinateur à celles hors de l'en-tête", async () => {
    await renderWithRouter(<Footer />);
    const hrefs = within(screen.getByRole("contentinfo"))
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"));
    for (const link of [...MAIN_NAV, ...SECONDARY_NAV]) expect(hrefs).toContain(link.to);
  });

  it("coupe la mesure d'audience dès que le visiteur la retire", async () => {
    saveConsent(DEFAULT_SETTINGS.cookies.version, { analytics: true, marketing: true });
    await renderWithRouter(
      <>
        <Footer />
        <CookieConsentBanner />
      </>,
    );
    act(() => fireEvent.click(screen.getByRole("button", { name: "Paramètres cookies" })));
    const bandeau = await screen.findByRole("dialog");
    fireEvent.click(within(bandeau).getAllByRole("switch")[0]!);
    fireEvent.click(within(bandeau).getByRole("button", { name: "Enregistrer mes choix" }));

    expect(stopAnalytics).toHaveBeenCalledTimes(1);
    expect(readConsent(DEFAULT_SETTINGS.cookies.version)?.choices.analytics).toBe(false);
  });

  it("met le focus dans le bandeau rouvert, puis le rend au bouton à la fermeture", async () => {
    await renderWithRouter(
      <>
        <Footer />
        <CookieConsentBanner />
      </>,
    );
    const bouton = screen.getByRole("button", { name: "Paramètres cookies" });
    bouton.focus();
    act(() => fireEvent.click(bouton));
    const bandeau = await screen.findByRole("dialog");
    expect(bandeau).toHaveFocus();

    fireEvent.click(within(bandeau).getByRole("button", { name: "Enregistrer mes choix" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(bouton).toHaveFocus();
  });
});
