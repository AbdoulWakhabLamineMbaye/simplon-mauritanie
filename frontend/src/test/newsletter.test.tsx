import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { NewsletterBlock } from "@/components/layout/NewsletterBlock";
import { subscribeToNewsletter } from "@/lib/api/public";
import { DEFAULT_SETTINGS } from "@/lib/site-settings";

import { renderWithRouter } from "./render";

// L'inscription à l'API est simulée : on vérifie ce que le formulaire envoie.
vi.mock("@/lib/api/public", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api/public")>()),
  subscribeToNewsletter: vi.fn(),
}));

beforeEach(() => vi.mocked(subscribeToNewsletter).mockReset());

const newsletter = {
  ...DEFAULT_SETTINGS.newsletter,
  title: "Abonnez-vous à notre newsletter",
  description: "Restez informés en temps réel sur nos opportunités.",
  buttonLabel: "S'abonner",
  placeholder: "Adresse e-mail",
  imageUrl: "/uploads/newsletter.png",
  questionText: "Vous avez une question ?",
  questionLabel: "Nous écrire",
  questionUrl: "/contact",
};

describe("NewsletterBlock", () => {
  it("affiche le titre, le texte, l'illustration, le champ et le lien « Nous écrire »", async () => {
    const { container } = await renderWithRouter(<NewsletterBlock />, { settings: { newsletter } });
    expect(
      screen.getByRole("heading", { name: "Abonnez-vous à notre newsletter" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Restez informés en temps réel sur nos opportunités.")).toBeVisible();
    expect(container.querySelector("img[src='/uploads/newsletter.png']")).not.toBeNull();
    expect(screen.getByPlaceholderText("Adresse e-mail")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /S'abonner/ })).toBeInTheDocument();
    expect(screen.getByText("Vous avez une question ?")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Nous écrire/ })).toHaveAttribute("href", "/contact");
  });

  it("n'affiche pas la question sans lien saisi", async () => {
    await renderWithRouter(<NewsletterBlock />, {
      settings: { newsletter: { ...newsletter, questionUrl: "" } },
    });
    expect(screen.queryByText("Vous avez une question ?")).not.toBeInTheDocument();
  });

  it("envoie l'adresse saisie à l'inscription", async () => {
    vi.mocked(subscribeToNewsletter).mockResolvedValue({ subscribed: true });
    await renderWithRouter(<NewsletterBlock />, { settings: { newsletter } });
    fireEvent.change(screen.getByLabelText("Adresse e-mail"), {
      target: { value: "aicha@exemple.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /S'abonner/ }));
    await waitFor(() => expect(subscribeToNewsletter).toHaveBeenCalledTimes(1));
    expect(vi.mocked(subscribeToNewsletter).mock.calls[0]?.[0]).toBe("aicha@exemple.com");
    expect(vi.mocked(subscribeToNewsletter).mock.calls[0]?.[1]).toBe("footer");
  });
});
