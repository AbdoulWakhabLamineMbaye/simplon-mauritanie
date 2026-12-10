import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

import { PASSWORD_RULE, isValidPassword } from "@/lib/password";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFieldErrors, errorMessage, withoutFieldErrors } from "@/lib/api/client";
import { authApi } from "@/lib/api/endpoints";
import { activationQuery } from "@/lib/queries";
import { sessionQuery } from "@/lib/session";

function AuthLayout({
  title,
  description,
  children,
}: {
  title: string;
  description?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 size-96 rounded-full bg-brand-green/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 -left-20 size-96 rounded-full bg-brand-accent/25 blur-3xl"
        />
        <span className="relative font-heading text-2xl font-extrabold">
          simplon<span className="text-brand-accent">.</span>{" "}
          <span className="font-semibold text-brand-green">Mauritanie</span>
        </span>
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-green">Back-office</p>
          <p className="mt-4 max-w-md font-heading text-4xl font-extrabold leading-tight">
            Gérez le site, les candidatures et la communauté.
          </p>
        </div>
        <p className="relative text-sm text-primary-foreground/60">
          Espace réservé à l’équipe Simplon Mauritanie.
        </p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-extrabold text-foreground">{title}</h1>
          {description && <p className="mt-2 text-muted-foreground">{description}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  error?: string | undefined;
}) {
  const [visible, setVisible] = useState(false);
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className={error ? "text-destructive" : undefined}>
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          required
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={errorId}
          className={`h-11 pr-11 ${error ? "border-destructive focus-visible:ring-destructive" : ""}`}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function FormAlert({
  children,
  tone = "error",
}: {
  children: ReactNode;
  tone?: "error" | "info" | "success";
}) {
  const classes = {
    error: "bg-destructive/10 text-destructive",
    info: "bg-chart-4/10 text-foreground",
    success: "bg-success/10 text-success",
  }[tone];
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl p-3 text-sm font-medium ${classes}`}
    >
      {children}
    </p>
  );
}

function SubmitButton({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <Button
      type="submit"
      disabled={busy}
      className="h-11 w-full rounded-xl bg-brand-accent font-bold text-white hover:bg-brand-accent/90"
    >
      {busy && <Loader2 className="size-4 animate-spin" />}
      {children}
    </Button>
  );
}

export function LoginPage({
  redirect,
  expired,
}: {
  redirect: string | undefined;
  expired: boolean;
}) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setFieldErrors({});
    try {
      const { user } = await authApi.login(email, password);
      queryClient.setQueryData(sessionQuery.queryKey, user);
      // Seules les adresses internes sont suivies : un lien externe ne peut pas servir de redirection.
      await navigate({
        to: redirect?.startsWith("/") && !redirect.startsWith("//") ? redirect : "/",
      });
    } catch (cause) {
      setFieldErrors(apiFieldErrors(cause));
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Connexion" description="Connectez-vous avec votre adresse @simplon.co.">
      <form onSubmit={(event) => void onSubmit(event)} className="space-y-5">
        {expired && (
          <FormAlert tone="info">
            Votre session a expiré : reconnectez-vous pour continuer.
          </FormAlert>
        )}
        <div className="space-y-2">
          <Label htmlFor="email" className={fieldErrors["email"] ? "text-destructive" : undefined}>
            E-mail
          </Label>
          <Input
            id="email"
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setFieldErrors((current) => withoutFieldErrors(current, "email"));
            }}
            aria-invalid={Boolean(fieldErrors["email"]) || undefined}
            aria-describedby={fieldErrors["email"] ? "email-error" : undefined}
            className={`h-11 ${fieldErrors["email"] ? "border-destructive" : ""}`}
          />
          {fieldErrors["email"] && (
            <p id="email-error" className="text-sm text-destructive">
              {fieldErrors["email"]}
            </p>
          )}
        </div>
        <PasswordField
          id="password"
          label="Mot de passe"
          value={password}
          onChange={(value) => {
            setPassword(value);
            setFieldErrors((current) => withoutFieldErrors(current, "password"));
          }}
          autoComplete="current-password"
          error={fieldErrors["password"]}
        />
        {error && <FormAlert>{error}</FormAlert>}
        <SubmitButton busy={busy}>Se connecter</SubmitButton>
        <Link
          to="/mot-de-passe-oublie"
          className="block text-center text-sm font-semibold text-primary underline-offset-4 hover:underline dark:text-brand-green"
        >
          Mot de passe oublié ?
        </Link>
      </form>
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "busy" | "sent" | { error: string }>("idle");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setState("busy");
    setFieldErrors({});
    try {
      await authApi.forgotPassword(email);
      setState("sent");
    } catch (cause) {
      setFieldErrors(apiFieldErrors(cause));
      setState({ error: errorMessage(cause) });
    }
  }

  return (
    <AuthLayout
      title="Mot de passe oublié"
      description="Recevez un lien pour choisir un nouveau mot de passe."
    >
      {state === "sent" ? (
        <FormAlert tone="success">
          Un e-mail vient de vous être envoyé. Le lien est valable une heure.
        </FormAlert>
      ) : (
        <form onSubmit={(event) => void onSubmit(event)} className="space-y-5">
          <div className="space-y-2">
            <Label
              htmlFor="email"
              className={fieldErrors["email"] ? "text-destructive" : undefined}
            >
              E-mail
            </Label>
            <Input
              id="email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setFieldErrors((current) => withoutFieldErrors(current, "email"));
              }}
              aria-invalid={Boolean(fieldErrors["email"]) || undefined}
              aria-describedby={fieldErrors["email"] ? "forgot-email-error" : undefined}
              className={`h-11 ${fieldErrors["email"] ? "border-destructive" : ""}`}
            />
            {fieldErrors["email"] && (
              <p id="forgot-email-error" className="text-sm text-destructive">
                {fieldErrors["email"]}
              </p>
            )}
          </div>
          {typeof state === "object" && <FormAlert>{state.error}</FormAlert>}
          <SubmitButton busy={state === "busy"}>Recevoir le lien</SubmitButton>
        </form>
      )}
      <Link
        to="/connexion"
        className="mt-6 block text-center text-sm font-semibold text-primary underline-offset-4 hover:underline dark:text-brand-green"
      >
        Retour à la connexion
      </Link>
    </AuthLayout>
  );
}

/** Choix d'un mot de passe depuis un lien reçu par e-mail : réinitialisation ou activation d'un nouveau compte. */
function ChoosePasswordForm({
  submitLabel,
  onSubmit,
}: {
  submitLabel: string;
  onSubmit: (password: string) => Promise<void>;
}) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFieldErrors({});
    if (!isValidPassword(password)) {
      setFieldErrors({ password: `Le mot de passe doit contenir ${PASSWORD_RULE}.` });
      return setError(`Le mot de passe doit contenir ${PASSWORD_RULE}.`);
    }
    if (password !== confirmation) {
      setFieldErrors({ confirmation: "Les deux mots de passe ne correspondent pas." });
      return setError("Les deux mots de passe ne correspondent pas.");
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit(password);
    } catch (cause) {
      setFieldErrors(apiFieldErrors(cause));
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="space-y-5">
      <PasswordField
        id="password"
        label="Nouveau mot de passe"
        value={password}
        onChange={(value) => {
          setPassword(value);
          setFieldErrors((current) => withoutFieldErrors(current, "password"));
        }}
        autoComplete="new-password"
        error={fieldErrors["password"]}
      />
      <PasswordField
        id="confirmation"
        label="Confirmation"
        value={confirmation}
        onChange={(value) => {
          setConfirmation(value);
          setFieldErrors((current) => withoutFieldErrors(current, "confirmation"));
        }}
        autoComplete="new-password"
        error={fieldErrors["confirmation"]}
      />
      <p className="text-xs text-muted-foreground">{PASSWORD_RULE}.</p>
      {error && <FormAlert>{error}</FormAlert>}
      <SubmitButton busy={busy}>{submitLabel}</SubmitButton>
    </form>
  );
}

export function ResetPasswordPage({ token }: { token: string | undefined }) {
  const navigate = useNavigate();
  if (!token) {
    return (
      <AuthLayout title="Lien incomplet">
        <FormAlert>Utilisez le lien reçu par e-mail, ou demandez-en un nouveau.</FormAlert>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title="Nouveau mot de passe">
      <ChoosePasswordForm
        submitLabel="Enregistrer le mot de passe"
        onSubmit={async (password) => {
          await authApi.resetPassword(token, password);
          await navigate({ to: "/connexion" });
        }}
      />
    </AuthLayout>
  );
}

export function ActivationPage({ token }: { token: string | undefined }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const pending = useQuery({
    ...activationQuery(token),
    enabled: Boolean(token),
  });

  if (!token || pending.isError) {
    return (
      <AuthLayout title="Lien d’activation non valable">
        <FormAlert>
          {pending.error ? errorMessage(pending.error) : "Utilisez le lien reçu par e-mail."}
        </FormAlert>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout
      title={
        pending.data
          ? `Bienvenue${pending.data.firstName ? `, ${pending.data.firstName}` : ""} !`
          : "Activation du compte"
      }
      description={
        pending.data ? `Choisissez le mot de passe du compte ${pending.data.email}.` : undefined
      }
    >
      <ChoosePasswordForm
        submitLabel="Activer mon compte"
        onSubmit={async (password) => {
          const { user } = await authApi.activate(token, password);
          queryClient.setQueryData(sessionQuery.queryKey, user);
          await navigate({ to: "/" });
        }}
      />
    </AuthLayout>
  );
}
