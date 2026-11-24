import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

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
import { contactSchema, type ContactValues } from "@/components/forms/schemas";
import { useFormSubmission } from "@/components/forms/useFormSubmission";

/** Formulaire de contact. Les sujets proposés et le message de confirmation viennent du back-office. */
export function ContactForm({
  subjects,
  successMessage,
}: {
  subjects: string[];
  successMessage: string;
}) {
  const { state, submit, reset } = useFormSubmission("contact");
  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: "",
      email: "",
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

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((values) => submit({ ...values, phone: values.phone || null }))}
      className="relative space-y-5"
    >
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
          autoComplete="tel"
          placeholder="+222 36 12 34 56"
          error={errors.phone?.message}
          {...form.register("phone")}
        />
        <SelectField
          label="Sujet"
          required
          options={options}
          error={errors.subject?.message}
          {...form.register("subject")}
        />
      </div>
      <TextAreaField
        label="Message"
        required
        error={errors.message?.message}
        {...form.register("message")}
      />
      <CheckboxField
        label={CONSENT_LABEL}
        error={errors.consent?.message}
        {...form.register("consent")}
      />
      <FormError state={state} />
      <SubmitButton state={state} label="Envoyer le message" />
    </form>
  );
}
