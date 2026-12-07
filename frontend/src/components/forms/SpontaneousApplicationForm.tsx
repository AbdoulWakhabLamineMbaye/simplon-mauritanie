import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { Briefcase, FileText, Mail, MapPin, Phone, Send, UserRound, X } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  AttachmentField,
  CheckboxField,
  HoneypotField,
  TextField,
} from "@/components/forms/fields";
import {
  CONSENT_LABEL,
  FormError,
  FormSuccess,
  SubmitButton,
} from "@/components/forms/FormFeedback";
import {
  spontaneousApplicationSchema,
  type SpontaneousApplicationValues,
} from "@/components/forms/schemas";
import { useFormSubmission } from "@/components/forms/useFormSubmission";
import type { UploadedAttachment } from "@/lib/api/public";

/**
 * Candidature spontanée (maquette) : « Informations personnelles » (nom, e-mail, téléphone, adresse, poste
 * souhaité facultatif), puis
 * « CV » (PDF à glisser-déposer), consentement, « Annuler » (retour à La Fabrique) et envoi.
 */
export function SpontaneousApplicationForm({ successMessage }: { successMessage: string }) {
  const { state, submit, reset } = useFormSubmission("candidature-spontanee");
  const [cv, setCv] = useState<UploadedAttachment | null>(null);
  const [cvError, setCvError] = useState<string>();
  const form = useForm<SpontaneousApplicationValues>({
    resolver: zodResolver(spontaneousApplicationSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      address: "",
      desiredPosition: "",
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
          reset();
        }}
      />
    );
  }

  const onSubmit = form.handleSubmit(async ({ consent: _consent, ...values }) => {
    if (!cv) {
      setCvError("Joignez votre CV au format PDF.");
      return;
    }
    const sent = await submit({ ...values, cvAttachmentId: cv.id, consent: true });
    // Un fichier n'est rattachable qu'à une seule demande : après un échec, il faut le renvoyer.
    if (!sent) setCv(null);
  });

  return (
    <form noValidate onSubmit={(event) => void onSubmit(event)} className="relative space-y-10">
      <HoneypotField {...form.register("website")} />

      <FormGroup icon={<UserRound className="size-4" />} title="Informations personnelles">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Nom complet"
            required
            icon={UserRound}
            autoComplete="name"
            placeholder="Ex. : Aïcha Ba"
            error={errors.fullName?.message}
            {...form.register("fullName")}
          />
          <TextField
            label="E-mail"
            type="email"
            required
            icon={Mail}
            autoComplete="email"
            placeholder="nom@exemple.com"
            error={errors.email?.message}
            {...form.register("email")}
          />
          <TextField
            label="Téléphone"
            type="tel"
            required
            icon={Phone}
            autoComplete="tel"
            placeholder="+222 36 12 34 56"
            error={errors.phone?.message}
            {...form.register("phone")}
          />
          <TextField
            label="Adresse"
            required
            icon={MapPin}
            autoComplete="street-address"
            placeholder="Ex. : Nouakchott, Mauritanie"
            error={errors.address?.message}
            {...form.register("address")}
          />
          {/* Facultatif : sert de sujet à la demande dans la boîte de réception du back-office. */}
          <TextField
            label="Poste souhaité"
            icon={Briefcase}
            placeholder="Ex. : Formateur·rice développement web"
            containerClassName="sm:col-span-2"
            error={errors.desiredPosition?.message}
            {...form.register("desiredPosition")}
          />
        </div>
      </FormGroup>

      <FormGroup icon={<FileText className="size-4" />} title="CV">
        <AttachmentField
          label="Votre CV"
          required
          variant="dropzone"
          value={cv}
          error={cvError}
          onChange={(file) => {
            setCv(file);
            setCvError(undefined);
          }}
        />
      </FormGroup>

      <div className="space-y-6 border-t border-border pt-8">
        <CheckboxField
          label={CONSENT_LABEL}
          error={errors.consent?.message}
          {...form.register("consent")}
        />
        <FormError state={state} />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/la-fabrique"
            className="inline-flex h-12 items-center gap-2 rounded-full border border-border px-6 text-sm font-bold text-primary transition hover:border-brand-accent hover:text-brand-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent dark:text-foreground"
          >
            <X aria-hidden="true" className="size-4" /> Annuler
          </Link>
          <SubmitButton
            state={state}
            label="Envoyer ma candidature"
            icon={<Send aria-hidden="true" className="size-4" />}
            className="rounded-full"
          />
        </div>
      </div>
    </form>
  );
}

/** Groupe de champs titré, avec une icône rouge (maquette). */
function FormGroup({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="space-y-5">
      <legend className="mb-5 flex items-center gap-2 text-lg font-bold text-primary dark:text-foreground">
        <span aria-hidden="true" className="text-brand-accent">
          {icon}
        </span>
        {title}
      </legend>
      {children}
    </fieldset>
  );
}
