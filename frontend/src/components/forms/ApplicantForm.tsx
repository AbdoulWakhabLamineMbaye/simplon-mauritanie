import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  AttachmentField,
  CheckboxField,
  HoneypotField,
  TextAreaField,
  TextField,
} from "@/components/forms/fields";
import {
  CONSENT_LABEL,
  FormError,
  FormSuccess,
  SubmitButton,
} from "@/components/forms/FormFeedback";
import { applicantSchema, type ApplicantValues } from "@/components/forms/schemas";
import { useFormSubmission } from "@/components/forms/useFormSubmission";
import type { UploadedAttachment } from "@/lib/api/public";

/**
 * Candidature avec CV : à une offre d'emploi (`jobOfferId`, lettre de motivation facultative) ou spontanée.
 * Les deux formulaires du Sénégal partagent ce composant.
 */
export function ApplicantForm({
  jobOfferId,
  successMessage,
}: {
  jobOfferId?: string;
  successMessage: string;
}) {
  const spontaneous = !jobOfferId;
  const { state, submit, reset } = useFormSubmission(
    spontaneous ? "candidature-spontanee" : "candidature-emploi",
  );
  const [cv, setCv] = useState<UploadedAttachment | null>(null);
  const [coverLetter, setCoverLetter] = useState<UploadedAttachment | null>(null);
  const [cvError, setCvError] = useState<string>();
  const form = useForm<ApplicantValues>({
    resolver: zodResolver(applicantSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      address: "",
      desiredPosition: "",
      message: "",
      consent: false,
      website: "",
    },
  });
  const { errors } = form.formState;

  if (state.status === "success") {
    return (
      <FormSuccess
        message={successMessage}
        reference={state.receipt.reference}
        onReset={() => {
          form.reset();
          setCv(null);
          setCoverLetter(null);
          reset();
        }}
      />
    );
  }

  const onSubmit = form.handleSubmit(
    async ({ desiredPosition, message, consent: _consent, ...values }) => {
      if (!cv) {
        setCvError("Joignez votre CV au format PDF.");
        return;
      }
      const sent = await submit(
        spontaneous
          ? { ...values, desiredPosition, message, cvAttachmentId: cv.id, consent: true }
          : {
              ...values,
              jobOfferId,
              motivation: message,
              cvAttachmentId: cv.id,
              coverLetterAttachmentId: coverLetter?.id ?? null,
              consent: true,
            },
      );
      // Un fichier n'est rattachable qu'à une seule demande : après un échec, il faut le renvoyer.
      if (!sent) {
        setCv(null);
        setCoverLetter(null);
      }
    },
  );

  return (
    <form noValidate onSubmit={(event) => void onSubmit(event)} className="relative space-y-5">
      <HoneypotField {...form.register("website")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Nom complet"
          required
          autoComplete="name"
          error={errors.fullName?.message}
          {...form.register("fullName")}
        />
        <TextField
          label="E-mail"
          type="email"
          required
          autoComplete="email"
          error={errors.email?.message}
          {...form.register("email")}
        />
        <TextField
          label="Téléphone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="+222 36 12 34 56"
          error={errors.phone?.message}
          {...form.register("phone")}
        />
        <TextField label="Adresse" autoComplete="street-address" {...form.register("address")} />
        {spontaneous && (
          <TextField
            label="Poste souhaité"
            containerClassName="sm:col-span-2"
            {...form.register("desiredPosition")}
          />
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <AttachmentField
          label="CV"
          required
          value={cv}
          error={cvError}
          onChange={(file) => {
            setCv(file);
            setCvError(undefined);
          }}
        />
        {!spontaneous && (
          <AttachmentField
            label="Lettre de motivation"
            value={coverLetter}
            onChange={setCoverLetter}
          />
        )}
      </div>
      <TextAreaField
        label={spontaneous ? "Message" : "Votre motivation"}
        {...form.register("message")}
      />
      <CheckboxField
        label={CONSENT_LABEL}
        error={errors.consent?.message}
        {...form.register("consent")}
      />
      <FormError state={state} />
      <SubmitButton state={state} label="Envoyer ma candidature" />
    </form>
  );
}
