import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SpontaneousApplicationForm } from "@/components/forms/SpontaneousApplicationForm";
import { SpontaneousApplicationPage } from "@/features/jobs/SpontaneousApplicationPage";
import { submitForm, uploadAttachment } from "@/lib/api/public";
import { DEFAULT_SETTINGS } from "@/lib/site-settings";

import { renderWithRouter } from "./render";

// L'envoi à l'API est simulé : on vérifie ce que le formulaire envoie.
vi.mock("@/lib/api/public", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api/public")>()),
  submitForm: vi.fn(),
  uploadAttachment: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(submitForm).mockReset();
  vi.mocked(uploadAttachment).mockReset();
});

const pdf = () => new File(["%PDF-1.7"], "cv.pdf", { type: "application/pdf" });

describe("SpontaneousApplicationPage", () => {
  it("affiche le panneau saisi dans le back-office", async () => {
    await renderWithRouter(
      <SpontaneousApplicationPage
        page={{
          page: "fabrique",
          sections: {
            spontaneous: {
              eyebrow: "La Fabrique",
              title: "Rejoignez l’équipe",
              description: "Envoyez-nous votre CV.",
              steps: [{ title: "Vos informations", text: "Nom, e-mail…" }],
            },
          },
        }}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Rejoignez l’équipe" })).toBeVisible();
    expect(screen.getByText("Envoyez-nous votre CV.")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("propose d'écrire à l'e-mail des réglages du site", async () => {
    await renderWithRouter(<SpontaneousApplicationPage page={null} />, {
      settings: { footer: { ...DEFAULT_SETTINGS.footer, email: "recrutement@simplon.mr" } },
    });
    expect(screen.getByRole("link", { name: "recrutement@simplon.mr" })).toHaveAttribute(
      "href",
      "mailto:recrutement@simplon.mr",
    );
  });

  it("affiche un panneau de repli sans section publiée", async () => {
    await renderWithRouter(<SpontaneousApplicationPage page={null} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Candidature spontanée" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Notre réponse")).toBeInTheDocument();
  });
});

describe("SpontaneousApplicationForm", () => {
  const fill = (label: RegExp, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });

  it("exige les coordonnées, l'adresse et le CV", async () => {
    await renderWithRouter(<SpontaneousApplicationForm successMessage="Merci" />);
    fireEvent.click(screen.getByRole("button", { name: /Envoyer ma candidature/ }));
    expect(await screen.findByText("L’adresse est obligatoire.")).toBeInTheDocument();
    expect(screen.getByText(/Le nom complet/)).toBeInTheDocument();
    expect(submitForm).not.toHaveBeenCalled();
  });

  it("envoie la candidature avec le CV déposé, puis affiche la confirmation", async () => {
    vi.mocked(uploadAttachment).mockResolvedValue({ id: "cv-1", fileName: "cv.pdf" } as never);
    vi.mocked(submitForm).mockResolvedValue({ reference: "CS-2026-0001" } as never);
    await renderWithRouter(<SpontaneousApplicationForm successMessage="Merci !" />);

    fill(/^Nom complet/, "Aïcha Ba");
    fill(/^E-mail/, "aicha@exemple.com");
    fill(/^Téléphone/, "+222 36 12 34 56");
    fill(/^Adresse/, "Nouakchott");
    fill(/^Poste souhaité/, "Formatrice data");
    // Glisser-déposer du CV sur la zone.
    fireEvent.drop(screen.getByText(/glissez-déposez-le ici/), {
      dataTransfer: { files: [pdf()] },
    });
    expect(await screen.findByText("cv.pdf")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: /Envoyer ma candidature/ }));

    await waitFor(() => expect(submitForm).toHaveBeenCalledTimes(1));
    expect(vi.mocked(submitForm).mock.calls[0]).toEqual([
      "candidature-spontanee",
      expect.objectContaining({
        fullName: "Aïcha Ba",
        address: "Nouakchott",
        desiredPosition: "Formatrice data",
        cvAttachmentId: "cv-1",
        consent: true,
      }),
    ]);
    expect(await screen.findByText("Merci !")).toBeInTheDocument();
  });

  it("laisse « Poste souhaité » facultatif : la candidature part sans", async () => {
    vi.mocked(uploadAttachment).mockResolvedValue({ id: "cv-1", fileName: "cv.pdf" } as never);
    vi.mocked(submitForm).mockResolvedValue({ reference: "CS-2026-0002" } as never);
    await renderWithRouter(<SpontaneousApplicationForm successMessage="Merci !" />);
    fill(/^Nom complet/, "Aïcha Ba");
    fill(/^E-mail/, "aicha@exemple.com");
    fill(/^Téléphone/, "+222 36 12 34 56");
    fill(/^Adresse/, "Nouakchott");
    expect(screen.getByLabelText(/^Poste souhaité/)).not.toBeRequired();
    fireEvent.change(screen.getByLabelText(/^Votre CV/), { target: { files: [pdf()] } });
    expect(await screen.findByText("cv.pdf")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: /Envoyer ma candidature/ }));
    await waitFor(() => expect(submitForm).toHaveBeenCalledTimes(1));
    expect(vi.mocked(submitForm).mock.calls[0]?.[1]).toMatchObject({ desiredPosition: "" });
  });

  it("refuse un fichier qui n'est pas un PDF", async () => {
    await renderWithRouter(<SpontaneousApplicationForm successMessage="Merci" />);
    fireEvent.change(screen.getByLabelText(/^Votre CV/), {
      target: { files: [new File(["x"], "cv.docx", { type: "application/msword" })] },
    });
    expect(
      await screen.findByText("Le fichier doit être un PDF de 2 Mo maximum."),
    ).toBeInTheDocument();
    expect(uploadAttachment).not.toHaveBeenCalled();
  });

  it("« Annuler » ramène à La Fabrique", async () => {
    await renderWithRouter(<SpontaneousApplicationForm successMessage="Merci" />);
    expect(screen.getByRole("link", { name: /Annuler/ })).toHaveAttribute("href", "/la-fabrique");
  });
});
