import { Loader2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { HoneypotField } from "@/components/forms/fields";
import { ApiError, errorMessage } from "@/lib/api/client";
import { subscribeToNewsletter } from "@/lib/api/public";
import { captchaToken } from "@/lib/recaptcha";

/** Inscription à la newsletter : une adresse e-mail suffit ; la confirmation arrive par e-mail. */
export function NewsletterForm({
  buttonLabel,
  placeholder,
  source,
}: {
  buttonLabel: string;
  placeholder: string;
  source: string;
}) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [sending, setSending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (website) return;
    setSending(true);
    try {
      await subscribeToNewsletter(email, source, await captchaToken("newsletter"));
      toast.success("Inscription confirmée : surveillez votre boîte de réception.");
      setEmail("");
    } catch (cause) {
      if (cause instanceof ApiError && cause.code === "ALREADY_SUBSCRIBED")
        toast.info(cause.message);
      else toast.error(errorMessage(cause));
    } finally {
      setSending(false);
    }
  }

  return (
    <form
      onSubmit={(event) => void onSubmit(event)}
      className="relative mt-7 flex max-w-xl flex-col gap-3 sm:flex-row"
    >
      <HoneypotField value={website} onChange={(event) => setWebsite(event.target.value)} />
      <label htmlFor={`newsletter-${source}`} className="sr-only">
        Adresse e-mail
      </label>
      <input
        id={`newsletter-${source}`}
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder={placeholder}
        className="h-14 flex-1 rounded-xl border border-input bg-background px-5 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <button
        type="submit"
        disabled={sending}
        className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-primary px-7 font-bold text-primary-foreground transition hover:bg-brand-accent disabled:opacity-70 dark:bg-brand-green dark:text-primary-foreground"
      >
        {sending ? (
          <Loader2 aria-hidden="true" className="size-5 animate-spin" />
        ) : (
          <Send aria-hidden="true" className="size-5" />
        )}
        {buttonLabel}
      </button>
    </form>
  );
}
