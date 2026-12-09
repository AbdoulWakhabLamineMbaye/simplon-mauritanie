import { ArrowUpRight, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { HoneypotField } from "@/components/forms/fields";
import { ApiError, errorMessage } from "@/lib/api/client";
import { subscribeToNewsletter } from "@/lib/api/public";
import { captchaToken } from "@/lib/recaptcha";

/**
 * Inscription à la newsletter : une adresse e-mail suffit ; la confirmation arrive par e-mail. Champ arrondi
 * avec le bouton à l'intérieur (maquette) ; sur petit écran, le bouton passe sous le champ.
 */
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
      className="relative mt-7 flex max-w-xl flex-col gap-2 rounded-3xl border border-border bg-card p-2 shadow-[0_18px_40px_-30px_rgba(0,0,0,0.45)] transition focus-within:border-brand-accent has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-brand-accent sm:flex-row sm:items-center sm:rounded-2xl dark:bg-background"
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
        className="h-12 min-w-0 flex-1 rounded-xl bg-transparent px-4 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none"
      />
      <button
        type="submit"
        disabled={sending}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-accent px-6 font-bold text-white shadow-[0_12px_30px_-12px_rgba(228,1,70,0.6)] transition hover:bg-brand-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 disabled:opacity-70"
      >
        {buttonLabel}
        {sending ? (
          <Loader2 aria-hidden="true" className="size-5 animate-spin" />
        ) : (
          <ArrowUpRight aria-hidden="true" className="size-5" />
        )}
      </button>
    </form>
  );
}
