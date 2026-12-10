import { zodResolver } from "@hookform/resolvers/zod";
import {
  Building2,
  HandCoins,
  type LucideIcon,
  MessageCircle,
  Presentation,
  Users,
} from "lucide-react";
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

/** Icône de chaque carte d'engagement (maquette). */
const ENGAGEMENT_ICONS: Record<PartnershipValues["engagementType"], LucideIcon> = {
  recruitment: Users,
  pedagogical: Presentation,
  funding: HandCoins,
  fabrique: Building2,
  other: MessageCircle,
};

const STEP_FIELDS: FieldPath<PartnershipValues>[][] = [
  ["engagementType"],
  ["organization", "firstName", "lastName", "position", "email", "phone", "sector"],
  ["message", "profilesSought", "headcount", "region", "consent"],
];

/**
 * Demande de partenariat en trois étapes ; les questions de la dernière étape dépendent de l'engagement choisi.
 * `initialEngagement` : engagement présélectionné (lien « Faire une demande » d'une carte de la page).
 */
export function PartnershipForm({
  successMessage,
  initialEngagement,
}: {
  successMessage: string;
  initialEngagement?: PartnershipValues["engagementType"] | undefined;
}) {
  const [step, setStep] = useState(0);
  const { state, submit, reset } = useFormSubmission("partenariat");
  const form = useForm<PartnershipValues>({
    resolver: zodResolver(partnershipSchema),
    defaultValues: {
      ...(initialEngagement ? { engagementType: initialEngagement } : {}),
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
  const chosen = ENGAGEMENT_TYPES.find((type) => type.value === engagement);
  // La dernière étape porte le nom de l'engagement choisi (« Fabrique », « Recrutement »…).
  const steps = ["Engagement", "Contact", chosen?.step ?? "Projet"];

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
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-brand-blue dark:text-foreground">
          {chosen?.title ?? "Devenir partenaire"}
        </h2>
        <p className="mt-2 text-muted-foreground">
          {chosen?.intro ??
            "Choisissez votre engagement, puis présentez votre structure et votre projet."}
        </p>
      </div>
      <Stepper steps={steps} current={step} currentDone={step === 0 && Boolean(chosen)} />

      <fieldset hidden={step !== 0} className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-6 w-full text-center sm:col-span-2">
          <span className="block text-2xl font-bold text-primary dark:text-foreground">
            Comment souhaitez-vous vous engager ?
          </span>
          <span className="mt-2 block text-sm text-muted-foreground">
            Sélectionnez le type d’engagement qui correspond le mieux à vos objectifs
          </span>
        </legend>
        {ENGAGEMENT_TYPES.map((type) => {
          const TypeIcon = ENGAGEMENT_ICONS[type.value];
          return (
            <label
              key={type.value}
              className={cn(
                "cursor-pointer rounded-2xl border p-6 transition hover:border-brand-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-accent",
                engagement === type.value
                  ? "border-brand-accent bg-brand-accent-soft dark:bg-brand-accent/15"
                  : "border-border bg-card",
              )}
            >
              <input
                type="radio"
                value={type.value}
                className="sr-only"
                {...form.register("engagementType")}
              />
              <TypeIcon aria-hidden="true" className="size-8 text-brand-accent" />
              <span className="mt-5 block font-bold text-primary dark:text-foreground">
                {type.label}
              </span>
              <span className="mt-2 block text-sm leading-6 text-muted-foreground">
                {type.description}
              </span>
            </label>
          );
        })}
        {errors.engagementType && (
          <p role="alert" className="text-sm font-medium text-destructive sm:col-span-2">
            {errors.engagementType.message}
          </p>
        )}
      </fieldset>

      <fieldset hidden={step !== 1} className="grid gap-5 sm:grid-cols-2">
        <legend className="sr-only">{steps[1]}</legend>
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
        <legend className="sr-only">{steps[2]}</legend>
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
        {step < steps.length - 1 ? (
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
