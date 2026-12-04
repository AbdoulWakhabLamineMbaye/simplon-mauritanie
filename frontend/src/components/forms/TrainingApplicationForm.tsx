import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";

import {
  CheckboxField,
  HoneypotField,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/forms/fields";
import {
  CONSENT_LABEL,
  FormError,
  FormSuccess,
  SubmitButton,
} from "@/components/forms/FormFeedback";
import {
  CIVILITIES,
  CURRENT_STATUSES,
  EDUCATION_LEVELS,
  trainingApplicationSchema,
  type TrainingApplicationValues,
} from "@/components/forms/schemas";
import { Stepper } from "@/components/forms/Stepper";
import { useFormSubmission } from "@/components/forms/useFormSubmission";
import { Button } from "@/components/ui/button";
import type { ApplicationTarget } from "@/lib/applications";

export type { ApplicationTarget } from "@/lib/applications";

const STEPS = ["Informations personnelles", "Profil et parcours", "Motivation et projet"] as const;

/** Phrase d'introduction de chaque étape (encadré affiché avec `showStepIntro`). */
const STEP_INTROS = [
  "La formation visée et vos coordonnées, pour que nous puissions vous recontacter.",
  "Votre situation actuelle, votre parcours et votre disponibilité.",
  "Ce qui vous motive et votre projet après la formation.",
] as const;

const STEP_FIELDS: FieldPath<TrainingApplicationValues>[][] = [
  ["target", "civility", "firstName", "lastName", "birthDate", "email", "phone", "city", "country"],
  [
    "currentStatus",
    "educationLevel",
    "school",
    "experience",
    "previousTrainings",
    "available",
    "constraints",
  ],
  ["motivation", "project", "skills", "consent"],
];

/**
 * Candidature à une formation, en trois étapes comme au Sénégal. Elle vise une rentrée ouverte (ou une
 * formation) ; l'API vérifie que les candidatures sont bien ouvertes.
 */
export function TrainingApplicationForm({
  targets,
  defaultTarget = "",
  successMessage,
  showStepIntro = false,
}: {
  targets: ApplicationTarget[];
  defaultTarget?: string;
  successMessage: string;
  /** Encadré « titre + phrase » au-dessus des champs de chaque étape (page Candidater). */
  showStepIntro?: boolean;
}) {
  const [step, setStep] = useState(0);
  const { state, submit, reset } = useFormSubmission("candidature-formation");
  const form = useForm<TrainingApplicationValues>({
    resolver: zodResolver(trainingApplicationSchema),
    defaultValues: {
      target: defaultTarget,
      firstName: "",
      lastName: "",
      birthDate: "",
      email: "",
      phone: "",
      city: "Nouakchott",
      country: "Mauritanie",
      school: "",
      experience: "",
      previousTrainings: "",
      constraints: "",
      motivation: "",
      project: "",
      skills: "",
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
          setStep(0);
          reset();
        }}
      />
    );
  }

  async function next() {
    if (await form.trigger(STEP_FIELDS[step])) setStep((current) => current + 1);
  }

  const onSubmit = form.handleSubmit(({ target, available, consent: _consent, ...values }) => {
    const [kind, id] = target.split(":");
    return submit({
      ...values,
      intakeId: kind === "intake" ? id : null,
      trainingId: kind === "training" ? id : null,
      available: available === "yes",
      interests: [],
      consent: true,
    });
  });

  return (
    <form noValidate onSubmit={(event) => void onSubmit(event)} className="relative">
      <HoneypotField {...form.register("website")} />
      <Stepper steps={STEPS} current={step} />
      {showStepIntro && (
        <div className="mb-8 rounded-2xl bg-ice px-6 py-5 text-center ring-1 ring-border/70 dark:bg-muted">
          <p className="font-heading text-lg font-bold text-primary dark:text-foreground sm:text-xl">
            {STEPS[step]}
          </p>
          <span
            aria-hidden="true"
            className="mx-auto mt-2 block h-0.5 w-12 rounded-full bg-brand-accent"
          />
          <p className="mt-3 text-sm text-muted-foreground">{STEP_INTROS[step]}</p>
        </div>
      )}

      <fieldset hidden={step !== 0} className="grid gap-5 sm:grid-cols-2">
        <legend className="sr-only">{STEPS[0]}</legend>
        <SelectField
          label="Rentrée ou formation visée"
          required
          containerClassName="sm:col-span-2"
          options={targets}
          error={errors.target?.message}
          {...form.register("target")}
        />
        <SelectField
          label="Civilité"
          required
          options={CIVILITIES}
          error={errors.civility?.message}
          {...form.register("civility")}
        />
        <TextField
          label="Date de naissance"
          type="date"
          required
          error={errors.birthDate?.message}
          {...form.register("birthDate")}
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
        <TextField
          label="Ville"
          required
          autoComplete="address-level2"
          error={errors.city?.message}
          {...form.register("city")}
        />
        <TextField
          label="Pays"
          required
          autoComplete="country-name"
          error={errors.country?.message}
          {...form.register("country")}
        />
      </fieldset>

      <fieldset hidden={step !== 1} className="grid gap-5 sm:grid-cols-2">
        <legend className="sr-only">{STEPS[1]}</legend>
        <SelectField
          label="Situation actuelle"
          required
          options={CURRENT_STATUSES}
          error={errors.currentStatus?.message}
          {...form.register("currentStatus")}
        />
        <SelectField
          label="Niveau d’études"
          required
          options={EDUCATION_LEVELS}
          error={errors.educationLevel?.message}
          {...form.register("educationLevel")}
        />
        <TextField
          label="Dernier établissement fréquenté"
          containerClassName="sm:col-span-2"
          {...form.register("school")}
        />
        <TextAreaField
          label="Expériences professionnelles"
          containerClassName="sm:col-span-2"
          rows={3}
          {...form.register("experience")}
        />
        <TextAreaField
          label="Formations déjà suivies"
          containerClassName="sm:col-span-2"
          rows={3}
          {...form.register("previousTrainings")}
        />
        <SelectField
          label="Disponible à temps plein pendant la formation"
          required
          options={[
            { value: "yes", label: "Oui" },
            { value: "no", label: "Non" },
          ]}
          error={errors.available?.message}
          {...form.register("available")}
        />
        <TextField label="Contraintes éventuelles" {...form.register("constraints")} />
      </fieldset>

      <fieldset hidden={step !== 2} className="space-y-5">
        <legend className="sr-only">{STEPS[2]}</legend>
        <TextAreaField
          label="Pourquoi souhaitez-vous suivre cette formation ?"
          required
          error={errors.motivation?.message}
          {...form.register("motivation")}
        />
        <TextAreaField label="Votre projet professionnel" rows={4} {...form.register("project")} />
        <TextField
          label="Compétences numériques actuelles"
          placeholder="Bureautique, HTML, réseaux sociaux…"
          {...form.register("skills")}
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
          <Button
            type="button"
            className="h-12 rounded-xl bg-brand-accent px-8 text-white hover:bg-brand-accent-strong"
            onClick={() => void next()}
          >
            Suivant
          </Button>
        ) : (
          <SubmitButton state={state} label="Envoyer ma candidature" />
        )}
      </div>
    </form>
  );
}
