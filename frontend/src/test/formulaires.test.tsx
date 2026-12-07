import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Mail, Send } from "lucide-react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApplicantForm } from "@/components/forms/ApplicantForm";
import { AttachmentField, TextField } from "@/components/forms/fields";
import { SubmitButton } from "@/components/forms/FormFeedback";
import { submitForm, uploadAttachment, type UploadedAttachment } from "@/lib/api/public";

import { renderWithRouter } from "./render";

// Les appels à l'API sont simulés : on vérifie ce que les champs et formulaires envoient.
vi.mock("@/lib/api/public", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api/public")>()),
  submitForm: vi.fn(),
  uploadAttachment: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(submitForm).mockReset();
  vi.mocked(uploadAttachment).mockReset();
});

const pdf = (name = "cv.pdf", size = 10) =>
  new File(["x".repeat(size)], name, { type: "application/pdf" });
const uploaded = (id: string, fileName: string): UploadedAttachment => ({
  id,
  fileName,
  sizeBytes: 10,
});

/** Champ fichier piloté, comme dans les formulaires. */
function Attachment({ variant = "compact" }: { variant?: "compact" | "dropzone" }) {
  const [value, setValue] = useState<UploadedAttachment | null>(null);
  return <AttachmentField label="CV" variant={variant} value={value} onChange={setValue} />;
}

describe("TextField", () => {
  it("affiche l'icône dans le champ sans changer son libellé accessible", () => {
    const { container } = render(<TextField label="E-mail" icon={Mail} required />);
    const input = screen.getByLabelText(/^E-mail/);
    expect(input).toHaveClass("pl-11");
    expect(container.querySelector("svg[aria-hidden='true']")).not.toBeNull();
  });

  it("relie le message d'erreur au champ", () => {
    render(<TextField label="Adresse" error="L’adresse est obligatoire." />);
    expect(screen.getByLabelText("Adresse")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("L’adresse est obligatoire.");
  });
});

describe("AttachmentField", () => {
  it("envoie le PDF déposé, l'affiche, puis permet de le retirer", async () => {
    vi.mocked(uploadAttachment).mockResolvedValue(uploaded("cv-1", "cv.pdf"));
    render(<Attachment />);
    fireEvent.drop(screen.getByText("Choisir un fichier PDF"), {
      dataTransfer: { files: [pdf()] },
    });
    expect(await screen.findByText("cv.pdf")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retirer le fichier" }));
    expect(screen.queryByText("cv.pdf")).not.toBeInTheDocument();
    expect(screen.getByText("Choisir un fichier PDF")).toBeInTheDocument();
  });

  it("refuse un PDF de plus de 2 Mo sans l'envoyer", async () => {
    render(<Attachment variant="dropzone" />);
    fireEvent.change(screen.getByLabelText(/^CV/), {
      target: { files: [pdf("gros.pdf", 2 * 1024 * 1024 + 1)] },
    });
    expect(
      await screen.findByText("Le fichier doit être un PDF de 2 Mo maximum."),
    ).toBeInTheDocument();
    expect(uploadAttachment).not.toHaveBeenCalled();
  });

  it("met la zone en évidence pendant le survol d'un fichier", () => {
    render(<Attachment variant="dropzone" />);
    const zone = screen.getByText(/glissez-déposez-le ici/).closest("label")!;
    fireEvent.dragOver(zone);
    expect(zone).toHaveClass("border-brand-accent");
    fireEvent.dragLeave(zone);
    expect(zone).not.toHaveClass("bg-brand-accent-soft");
  });
});

describe("SubmitButton", () => {
  it("affiche l'icône, puis « Envoi en cours… » pendant l'envoi", () => {
    const { rerender } = render(
      <SubmitButton
        state={{ status: "idle" }}
        label="Envoyer"
        icon={<Send data-testid="icone" />}
      />,
    );
    expect(screen.getByTestId("icone")).toBeInTheDocument();
    rerender(
      <SubmitButton
        state={{ status: "submitting" }}
        label="Envoyer"
        icon={<Send data-testid="icone" />}
      />,
    );
    expect(screen.getByRole("button", { name: /Envoi en cours/ })).toBeDisabled();
    expect(screen.queryByTestId("icone")).not.toBeInTheDocument();
  });
});

describe("ApplicantForm (offre d'emploi)", () => {
  const fill = (label: RegExp, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });

  function fillContact() {
    fill(/^Nom complet/, "Aïcha Ba");
    fill(/^E-mail/, "aicha@exemple.com");
    fill(/^Téléphone/, "+222 36 12 34 56");
    fireEvent.click(screen.getByRole("checkbox"));
  }

  it("demande le CV avant d'envoyer", async () => {
    await renderWithRouter(<ApplicantForm jobOfferId="o-1" successMessage="Merci" />);
    fillContact();
    fireEvent.click(screen.getByRole("button", { name: /Envoyer ma candidature/ }));
    expect(await screen.findByText("Joignez votre CV au format PDF.")).toBeInTheDocument();
    expect(submitForm).not.toHaveBeenCalled();
  });

  it("envoie l'offre, la motivation, le CV et la lettre de motivation", async () => {
    vi.mocked(uploadAttachment)
      .mockResolvedValueOnce(uploaded("cv-1", "cv.pdf"))
      .mockResolvedValueOnce(uploaded("lettre-1", "lettre.pdf"));
    vi.mocked(submitForm).mockResolvedValue({ reference: "CE-2026-0001" } as never);
    await renderWithRouter(<ApplicantForm jobOfferId="o-1" successMessage="Merci !" />);

    fillContact();
    fill(/^Votre motivation/, "Je souhaite rejoindre l’équipe.");
    fireEvent.change(screen.getByLabelText(/^CV/), { target: { files: [pdf()] } });
    expect(await screen.findByText("cv.pdf")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/^Lettre de motivation/), {
      target: { files: [pdf("lettre.pdf")] },
    });
    expect(await screen.findByText("lettre.pdf")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Envoyer ma candidature/ }));

    await waitFor(() => expect(submitForm).toHaveBeenCalledTimes(1));
    expect(vi.mocked(submitForm).mock.calls[0]).toEqual([
      "candidature-emploi",
      expect.objectContaining({
        jobOfferId: "o-1",
        fullName: "Aïcha Ba",
        motivation: "Je souhaite rejoindre l’équipe.",
        cvAttachmentId: "cv-1",
        coverLetterAttachmentId: "lettre-1",
        consent: true,
      }),
    ]);
    expect(vi.mocked(submitForm).mock.calls[0]?.[1]).not.toHaveProperty("desiredPosition");
    expect(await screen.findByText("Merci !")).toBeInTheDocument();
  });
});
