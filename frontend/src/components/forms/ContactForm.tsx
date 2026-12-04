import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2 } from "lucide-react";
import { useId } from "react";
import { useForm } from "react-hook-form";

import {
  CheckboxField,
  HoneypotField,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/forms/fields";
import { CONSENT_LABEL, FormError, FormSuccess } from "@/components/forms/FormFeedback";
import { contactSchema, type ContactValues } from "@/components/forms/schemas";
import { useFormSubmission } from "@/components/forms/useFormSubmission";
import { cn } from "@/lib/utils";

/** Indicatifs proposés pour le téléphone (Mauritanie par défaut, puis la sous-région et la France). */
const DIAL_CODES = [
  { value: "+222", label: "🇲🇷 +222" },
  { value: "+221", label: "🇸🇳 +221" },
  { value: "+212", label: "🇲🇦 +212" },
  { value: "+223", label: "🇲🇱 +223" },
  { value: "+213", label: "🇩🇿 +213" },
  { value: "+33", label: "🇫🇷 +33" },
] as const;

/**
 * Formulaire de contact (maquette Simplon Sénégal) : prénom, nom, téléphone avec indicatif, e-mail, sujet et
 * message. Les sujets et le message de confirmation viennent du back-office ; l'API reçoit `fullName` et
 * le téléphone complet, comme avant.
 */
export function ContactForm({
  subjects,
  successMessage,
}: {
  subjects: string[];
  successMessage: string;
}) {
  const phoneId = useId();
  const { state, submit, reset } = useFormSubmission("contact");
  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      dialCode: "+222",
      phone: "",
      subject: "",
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
          reset();
        }}
      />
    );
  }

  const options = (subjects.length > 0 ? subjects : ["Demande d’information"]).map((label) => ({
    value: label,
    label,
  }));

  const onSubmit = form.handleSubmit(
    ({ firstName, lastName, dialCode, phone, consent: _consent, ...values }) =>
      submit({
        ...values,
        fullName: `${firstName} ${lastName}`.trim(),
        phone: phone ? `${dialCode} ${phone}` : null,
        consent: true,
      }),
  );
  const sending = state.status === "submitting";

  return (
    <form noValidate onSubmit={(event) => void onSubmit(event)} className="relative space-y-5">
      <HoneypotField {...form.register("website")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Prénom"
          required
          autoComplete="given-name"
          placeholder="Votre prénom"
          error={errors.firstName?.message}
          {...form.register("firstName")}
        />
        <TextField
          label="Nom"
          required
          autoComplete="family-name"
          placeholder="Votre nom"
          error={errors.lastName?.message}
          {...form.register("lastName")}
        />

        {/* Téléphone : indicatif pays + numéro, dans un même champ visuel. */}
        <div className="space-y-2">
          <label htmlFor={phoneId} className="text-sm font-semibold text-foreground">
            Téléphone
          </label>
          <div
            className={cn(
              "flex h-12 overflow-hidden rounded-xl border border-input bg-background focus-within:ring-2 focus-within:ring-ring",
              errors.phone && "border-destructive",
            )}
          >
            <select
              aria-label="Indicatif du pays"
              className="h-full border-r border-input bg-muted/60 pl-3 pr-1 text-sm outline-none"
              {...form.register("dialCode")}
            >
              {DIAL_CODES.map((code) => (
                <option key={code.value} value={code.value}>
                  {code.label}
                </option>
              ))}
            </select>
            <input
              id={phoneId}
              type="tel"
              autoComplete="tel-national"
              placeholder="36 12 34 56"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? `${phoneId}-error` : undefined}
              className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
              {...form.register("phone")}
            />
          </div>
          {errors.phone && (
            <p
              id={`${phoneId}-error`}
              role="alert"
              className="text-sm font-medium text-destructive"
            >
              {errors.phone.message}
            </p>
          )}
        </div>

        <TextField
          label="E-mail"
          type="email"
          required
          autoComplete="email"
          placeholder="exemple@domaine.com"
          error={errors.email?.message}
          {...form.register("email")}
        />
        <SelectField
          label="Votre besoin"
          required
          options={options}
          containerClassName="sm:col-span-2"
          error={errors.subject?.message}
          {...form.register("subject")}
        />
      </div>
      <TextAreaField
        label="Message"
        required
        placeholder="Décrivez votre besoin…"
        error={errors.message?.message}
        {...form.register("message")}
      />
      <CheckboxField
        label={CONSENT_LABEL}
        error={errors.consent?.message}
        {...form.register("consent")}
      />
      <FormError state={state} />
      <button
        type="submit"
        disabled={sending}
        className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-brand-accent py-3.5 text-base font-bold text-white shadow-[0_14px_30px_-14px_rgba(228,0,70,0.8)] transition hover:bg-brand-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 disabled:opacity-70"
      >
        {sending ? (
          <>
            <Loader2 aria-hidden="true" className="size-5 animate-spin" /> Envoi en cours…
          </>
        ) : (
          <>
            Envoyer <ArrowRight aria-hidden="true" className="size-5" />
          </>
        )}
      </button>
    </form>
  );
}
