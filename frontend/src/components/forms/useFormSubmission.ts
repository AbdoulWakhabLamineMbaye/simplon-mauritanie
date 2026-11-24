import { useState } from "react";

import { errorMessage } from "@/lib/api/client";
import { submitForm, type FormReceipt, type FormRoute } from "@/lib/api/public";
import { captchaToken } from "@/lib/recaptcha";

export type SubmissionState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success"; receipt: FormReceipt }
  | { status: "error"; message: string };

/**
 * Envoi d'un formulaire public : jeton anti-robot, appel de l'API, état d'avancement et message d'erreur.
 * Le formulaire n'a plus qu'à fournir ses réponses.
 */
export function useFormSubmission(form: FormRoute) {
  const [state, setState] = useState<SubmissionState>({ status: "idle" });

  async function submit(values: Record<string, unknown>): Promise<boolean> {
    setState({ status: "submitting" });
    try {
      const receipt = await submitForm(form, { ...values, captchaToken: await captchaToken(form) });
      setState({ status: "success", receipt });
      return true;
    } catch (cause) {
      setState({ status: "error", message: errorMessage(cause) });
      return false;
    }
  }

  return { state, submit, reset: () => setState({ status: "idle" }) };
}
