import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ContactInfoCards, ContactMap } from "@/features/contact/components";
import { ContactForm } from "@/components/forms/ContactForm";
import { submitForm } from "@/lib/api/public";
import { ContactPage } from "@/features/contact/ContactPage";
import { DEFAULT_SETTINGS } from "@/lib/site-settings";

import { renderWithRouter } from "./render";

// L'envoi à l'API est simulé : on vérifie ce que le formulaire envoie.
vi.mock("@/lib/api/public", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api/public")>()),
  submitForm: vi.fn(),
}));

beforeEach(() => vi.mocked(submitForm).mockReset());

describe("ContactInfoCards", () => {
  it("affiche une carte par information renseignée, avec liens d'appel et d'e-mail", async () => {
    await renderWithRouter(
      <ContactInfoCards
        details={{
          address: "Nouakchott, Mauritanie",
          phones: ["+222 36 12 34 56", "", "+222 45 00 00 00"],
          email: "contact@simplon.mr",
        }}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("Téléphones")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "+222 36 12 34 56" })).toHaveAttribute(
      "href",
      "tel:+22236123456",
    );
    expect(screen.getByRole("link", { name: "contact@simplon.mr" })).toHaveAttribute(
      "href",
      "mailto:contact@simplon.mr",
    );
  });

  it("n'affiche que les cartes renseignées, et rien sans information", async () => {
    const { rerender } = await renderWithRouter(
      <ContactInfoCards details={{ address: "Nouakchott", phones: [""], email: "" }} />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    rerender(<ContactInfoCards details={{ address: "", phones: [], email: "" }} />);
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
  });
});

describe("ContactMap", () => {
  it("se centre sur le centre et place un repère quand le lien de carte a des coordonnées", async () => {
    await renderWithRouter(
      <ContactMap mapUrl="https://www.google.com/maps/@18.0861,-15.9752,17z" label="Nouakchott" />,
    );
    const iframe = screen.getByTitle("Carte : Nouakchott");
    expect(iframe.getAttribute("src")).toContain("openstreetmap.org/export/embed.html");
    expect(iframe.getAttribute("src")).toContain("marker=18.0861,-15.9752");
    expect(screen.getByRole("link", { name: /Itinéraire/ })).toHaveAttribute("target", "_blank");
  });

  it("montre Nouakchott sans repère ni itinéraire sans lien de carte", async () => {
    await renderWithRouter(<ContactMap label="Nouakchott" />);
    expect(screen.getByTitle("Carte : Nouakchott").getAttribute("src")).not.toContain("marker=");
    expect(screen.queryByRole("link", { name: /Itinéraire/ })).not.toBeInTheDocument();
  });
});

describe("ContactForm", () => {
  const fill = (label: RegExp, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });

  it("signale les champs obligatoires manquants sans rien envoyer", async () => {
    await renderWithRouter(<ContactForm subjects={["Partenariat"]} successMessage="Merci" />);
    fireEvent.click(screen.getByRole("button", { name: /Envoyer/ }));
    expect(await screen.findByText(/Le prénom/)).toBeInTheDocument();
    expect(submitForm).not.toHaveBeenCalled();
  });

  it("envoie le nom complet et le téléphone avec l'indicatif, puis affiche la confirmation", async () => {
    vi.mocked(submitForm).mockResolvedValue({ reference: "CT-2026-0001" } as never);
    await renderWithRouter(<ContactForm subjects={["Partenariat"]} successMessage="Merci !" />);

    fill(/^Prénom/, "Aïcha");
    fill(/^Nom/, "Ba");
    fill(/^Téléphone/, "36 12 34 56");
    fireEvent.change(screen.getByLabelText("Indicatif du pays"), { target: { value: "+221" } });
    fill(/^E-mail/, "aicha@exemple.com");
    fireEvent.change(screen.getByLabelText(/Votre besoin/), { target: { value: "Partenariat" } });
    fill(/^Message/, "Bonjour, je souhaite un rendez-vous.");
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: /Envoyer/ }));

    await waitFor(() => expect(submitForm).toHaveBeenCalledTimes(1));
    expect(vi.mocked(submitForm).mock.calls[0]).toEqual([
      "contact",
      expect.objectContaining({
        fullName: "Aïcha Ba",
        phone: "+221 36 12 34 56",
        email: "aicha@exemple.com",
        subject: "Partenariat",
        consent: true,
      }),
    ]);
    expect(await screen.findByText("Merci !")).toBeInTheDocument();
  });
});

describe("ContactPage", () => {
  it("n'affiche qu'une fois un numéro saisi dans les réglages et pour le centre", async () => {
    await renderWithRouter(
      <ContactPage
        page={{
          page: "contact",
          sections: {
            centres: {
              items: [
                { name: "Centre", address: "Rue 1", city: "Nouakchott", phone: "+222 36 12 34 56" },
              ],
            },
          },
        }}
      />,
      { settings: { footer: { ...DEFAULT_SETTINGS.footer, phone: "+222 36 12 34 56" } } },
    );
    // Le pied de page affiche aussi le numéro : on ne compte que les cartes de la page.
    expect(
      within(screen.getByRole("main")).getAllByRole("link", { name: "+222 36 12 34 56" }),
    ).toHaveLength(1);
  });
});

describe("ContactForm › téléphone", () => {
  it("indique les caractères acceptés pour le numéro", async () => {
    await renderWithRouter(<ContactForm subjects={["Partenariat"]} successMessage="Merci" />);
    fireEvent.change(screen.getByLabelText(/^Téléphone/), { target: { value: "36 12 ab" } });
    fireEvent.click(screen.getByRole("button", { name: /Envoyer/ }));
    expect(
      await screen.findByText(
        "Le numéro ne peut contenir que des chiffres, des espaces, des points ou des tirets.",
      ),
    ).toBeInTheDocument();
  });
});

describe("ContactPage › textes du back-office", () => {
  it("affiche le titre du formulaire et la phrase du visuel saisis dans le back-office", async () => {
    await renderWithRouter(
      <ContactPage
        page={{
          page: "contact",
          sections: {
            form: {
              title: "Écrivez-nous",
              formTitle: "Parlons de votre projet",
              visualText: "À votre écoute.",
            },
          },
        }}
      />,
    );
    expect(screen.getByRole("heading", { name: "Parlons de votre projet" })).toBeInTheDocument();
    expect(screen.getByText("À votre écoute.")).toBeInTheDocument();
  });
});
