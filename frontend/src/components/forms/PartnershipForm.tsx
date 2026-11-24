import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";

import { CheckboxField, HoneypotField, TextAreaField, TextField } from "@/components/forms/fields";
import {
  CONSENT_LABEL,
  FormError,
  FormSuccess,
  SubmitButton,
} from "@/components/forms/FormFeedback";
import {
  ENGAGEMENT_TYPES,
  partnershipSchema,
  type PartnershipValues,
} from "@/components/forms/schemas";
import { Stepper } from "@/components/forms/Stepper";
import { useFormSubmission } from "@/components/forms/useFormSubmission";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = ["Type d’engagement", "Informations de contact", "Détails du projet"] as const;

const STEP_FIELDS: FieldPath<PartnershipValues>[][] = [
  ["engagementType"],
  ["organization", "firstName", "lastName", "position", "email", "phone", "sector"],
  ["message", "profilesSought", "headcount", "region", "consent"],
];

/** Demande de partenariat en trois étapes ; les questions de la dernière étape dépendent de l'engagement choisi. */
export function PartnershipForm({ successMessage }: { successMessage: string }) {
  const [step, setStep] = useState(0);
  const { state, submit, reset } = useFormSubmission("partenariat");
  const form = useForm<PartnershipValues>({
    resolver: zodResolver(partnershipSchema),
    defaultValues: {
      organization: "",
      firstName: "",
      lastName: "",
      position: "",
      email: "",
      phone: "",
      sector: "",
      message: "",
      profilesSought: "",
      headcount: "",
      region: "",
      newsletterOptIn: false,
      consent: false,
      website: "",
    },
  });
  const { errors } = form.formState;
  const engagement = form.watch("engagementType");

  if (state.status === "success") {
    return (
      <FormSuccess
        message={successMessage}
        reference={state.receipt.reference}
        onReset={() => {
          form.reset();
          setStep(0);
          reset();
        }}
      />
    );
  }

  async function next() {
    if (await form.trigger(STEP_FIELDS[step])) setStep((current) => current + 1);
  }

  const onSubmit = form.handleSubmit(({ headcount, consent: _consent, ...values }) =>
    submit({ ...values, headcount: headcount ? Number(headcount) : null, consent: true }),
  );

  return (
    <form noValidate onSubmit={(event) => void onSubmit(event)} className="relative">
      <HoneypotField {...form.register("website")} />
      <Stepper steps={STEPS} current={step} />

      <fieldset hidden={step !== 0} className="grid gap-4 sm:grid-cols-2">
        <legend className="sr-only">{STEPS[0]}</legend>
        {ENGAGEMENT_TYPES.map((type) => (
          <label
            key={type.value}
            className={cn(
              "cursor-pointer rounded-2xl border-2 p-5 transition hover:border-brand-accent",
              engagement === type.value
                ? "border-brand-accent bg-brand-accent-soft dark:bg-brand-accent/15"
                : "border-border",
            )}
          >
            <input
              type="radio"
              value={type.value}
              className="sr-only"
              {...form.register("engagementType")}
            />
            <span className="block font-bold text-primary dark:text-foreground">{type.label}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{type.description}</span>
          </label>
        ))}
        {errors.engagementType && (
          <p role="alert" className="text-sm font-medium text-destructive sm:col-span-2">
            {errors.engagementType.message}
          </p>
        )}
      </fieldset>

      <fieldset hidden={step !== 1} className="grid gap-5 sm:grid-cols-2">
        <legend className="sr-only">{STEPS[1]}</legend>
        <TextField
          label="Structure"
          required
          autoComplete="organization"
          containerClassName="sm:col-span-2"
          error={errors.organization?.message}
          {...form.register("organization")}
        />
        <TextField
          label="Prénom"
          required
          autoComplete="given-name"
          error={errors.firstName?.message}
          {...form.register("firstName")}
        />
        <TextField
          label="Nom"
          required
          autoComplete="family-name"
          error={errors.lastName?.message}
          {...form.register("lastName")}
        />
        <TextField
          label="Fonction"
          autoComplete="organization-title"
          {...form.register("position")}
        />
        <TextField label="Secteur d’activité" {...form.register("sector")} />
        <TextField
          label="E-mail professionnel"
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
          placeholder="+222 45 12 34 56"
          error={errors.phone?.message}
          {...form.register("phone")}
        />
      </fieldset>

      <fieldset hidden={step !== 2} className="space-y-5">
        <legend className="sr-only">{STEPS[2]}</legend>
        {engagement === "recruitment" && (
          <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
            <TextField
              label="Profils recherchés"
              placeholder="Développeur·se web, data analyst…"
              {...form.register("profilesSought")}
            />
            <TextField
              label="Nombre de recrutements"
              inputMode="numeric"
              error={errors.headcount?.message}
              {...form.register("headcount")}
            />
          </div>
        )}
        {engagement === "fabrique" && (
          <TextField label="Ville ou région envisagée" {...form.register("region")} />
        )}
        <TextAreaField
          label="Décrivez votre projet"
          required
          error={errors.message?.message}
          {...form.register("message")}
        />
        <CheckboxField
          label="Je souhaite recevoir la newsletter de Simplon Mauritanie."
          {...form.register("newsletterOptIn")}
        />
        <CheckboxField
          label={CONSENT_LABEL}
          error={errors.consent?.message}
          {...form.register("consent")}
        />
        <FormError state={state} />
      </fieldset>

      <div className="mt-8 flex flex-wrap justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          className="h-12 rounded-xl"
          disabled={step === 0}
          onClick={() => setStep((current) => current - 1)}
        >
          Précédent
        </Button>
        {step < STEPS.length - 1 ? (
          <Button type="button" className="h-12 rounded-xl px-8" onClick={() => void next()}>
            Suivant
          </Button>
        ) : (
          <SubmitButton state={state} label="Envoyer ma demande" />
        )}
      </div>
    </form>
  );
}
