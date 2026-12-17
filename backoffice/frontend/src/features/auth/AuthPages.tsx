import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

import { PASSWORD_RULE, isValidPassword } from "@/lib/password";

import { PasswordStrength } from "@/components/forms/PasswordStrength";
import { SkipLink } from "@/components/layout/SkipLink";
import { FieldError } from "@/components/shared/ui-kit";
import { useFieldErrors } from "@/lib/api/use-field-errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { API_BASE_URL, errorMessage, query } from "@/lib/api/client";
import { authApi } from "@/lib/api/endpoints";
import { safeInternalPath } from "@/lib/auth-redirect";
import { GOOGLE_ERROR_MESSAGES, type GoogleError } from "@/lib/google-errors";
import { formatRemaining, linkExpiry } from "@/lib/link-expiry";
import { activationQuery, passwordResetQuery } from "@/lib/queries";
import { sessionQuery, type SessionData } from "@/lib/session";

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
      <SkipLink />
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
      <main
        id="contenu"
        tabIndex={-1}
        className="flex items-center justify-center p-6 outline-none"
      >
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-extrabold text-foreground">{title}</h1>
          {description && <p className="mt-2 text-muted-foreground">{description}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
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
  describedBy,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  error?: string | undefined;
  describedBy?: string | undefined;
}) {
  const [visible, setVisible] = useState(false);
  const errorId = error ? `${id}-error` : undefined;
  const describedIds = [describedBy, errorId].filter(Boolean).join(" ") || undefined;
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
          aria-describedby={describedIds}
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

function SubmitButton({
  busy,
  disabled,
  children,
}: {
  busy: boolean;
  disabled?: boolean | undefined;
  children: ReactNode;
}) {
  return (
    <Button
      type="submit"
      disabled={busy || disabled}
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
  googleError,
  googleEnabled = false,
}: {
  redirect: string | undefined;
  expired: boolean;
  googleError?: GoogleError | undefined;
  googleEnabled?: boolean | undefined;
}) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const loginErrors = useFieldErrors();
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    loginErrors.reset();
    try {
      const { user, expiresAt } = await authApi.login(email, password);
      const googleLoginEnabled =
        queryClient.getQueryData<SessionData>(sessionQuery.queryKey)?.googleLoginEnabled ?? false;
      queryClient.setQueryData(sessionQuery.queryKey, { user, expiresAt, googleLoginEnabled });
      await navigate({ to: safeInternalPath(redirect) });
    } catch (cause) {
      loginErrors.fromError(cause);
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
        {googleError && (
          <FormAlert>
            {GOOGLE_ERROR_MESSAGES[googleError] ?? GOOGLE_ERROR_MESSAGES["google"]}
          </FormAlert>
        )}
        <div className="space-y-2">
          <Label
            htmlFor="email"
            className={loginErrors.errors["email"] ? "text-destructive" : undefined}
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
              loginErrors.clear("email");
            }}
            {...loginErrors.props("email")}
            className={`h-11 ${loginErrors.errors["email"] ? "border-destructive" : ""}`}
          />
          <FieldError id={loginErrors.errorId("email")} message={loginErrors.errors["email"]} />
        </div>
        <PasswordField
          id="password"
          label="Mot de passe"
          value={password}
          onChange={(value) => {
            setPassword(value);
            loginErrors.clear("password");
          }}
          autoComplete="current-password"
          error={loginErrors.errors["password"]}
        />
        {error && <FormAlert>{error}</FormAlert>}
        <SubmitButton busy={busy}>Se connecter</SubmitButton>
        {googleEnabled && (
          <>
            <div className="flex items-center gap-3" aria-hidden="true">
              <span className="h-px flex-1 bg-border" />
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                ou
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>
            <Button asChild variant="outline" className="h-11 w-full rounded-xl font-bold">
              <a
                href={`${API_BASE_URL}/api/v1/auth/google/login${query({ redirect: safeInternalPath(redirect) })}`}
              >
                Continuer avec Google
              </a>
            </Button>
          </>
        )}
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
  const forgotErrors = useFieldErrors("forgot");
  const [state, setState] = useState<"idle" | "busy" | "sent" | { error: string }>("idle");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setState("busy");
    forgotErrors.reset();
    try {
      await authApi.forgotPassword(email);
      setState("sent");
    } catch (cause) {
      forgotErrors.fromError(cause);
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
              className={forgotErrors.errors["email"] ? "text-destructive" : undefined}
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
                forgotErrors.clear("email");
              }}
              {...forgotErrors.props("email")}
              className={`h-11 ${forgotErrors.errors["email"] ? "border-destructive" : ""}`}
            />
            <FieldError id={forgotErrors.errorId("email")} message={forgotErrors.errors["email"]} />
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

/** Temps restant avant l'expiration du lien, rafraîchi régulièrement : la saisie, elle, n'est jamais réinitialisée. */
function useLinkExpiry(expiresAt: string | undefined) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    if (!expiresAt) return;
    const timer = setInterval(() => setNowMs(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, [expiresAt]);
  return linkExpiry(expiresAt, nowMs);
}

/** Choix d'un mot de passe depuis un lien reçu par e-mail : réinitialisation ou activation d'un nouveau compte. */
function ChoosePasswordForm({
  submitLabel,
  expiresAt,
  onSubmit,
}: {
  submitLabel: string;
  expiresAt?: string | undefined;
  onSubmit: (password: string) => Promise<void>;
}) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const passwordErrors = useFieldErrors();
  const [busy, setBusy] = useState(false);
  const expiry = useLinkExpiry(expiresAt);

  async function submit(event: FormEvent) {
    event.preventDefault();
    passwordErrors.reset();
    if (expiry.expired) {
      return setError(
        "Ce lien a expiré : votre saisie est conservée sur cette page, mais demandez-en un nouveau.",
      );
    }
    if (!isValidPassword(password)) {
      passwordErrors.replace({ password: `Le mot de passe doit contenir ${PASSWORD_RULE}.` });
      return setError(`Le mot de passe doit contenir ${PASSWORD_RULE}.`);
    }
    if (password !== confirmation) {
      passwordErrors.replace({ confirmation: "Les deux mots de passe ne correspondent pas." });
      return setError("Les deux mots de passe ne correspondent pas.");
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit(password);
    } catch (cause) {
      passwordErrors.fromError(cause);
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="space-y-5">
      {expiry.expired && (
        <FormAlert>
          Ce lien a expiré : votre saisie est conservée sur cette page, mais ce mot de passe ne peut
          plus être enregistré avec ce lien. Demandez-en un nouveau.
        </FormAlert>
      )}
      {expiry.expiringSoon && expiry.remainingMs !== null && (
        <FormAlert tone="info">
          Attention : ce lien expire dans {formatRemaining(expiry.remainingMs)}. Votre saisie est
          conservée : terminez puis enregistrez votre mot de passe avant son expiration.
        </FormAlert>
      )}
      <PasswordField
        id="password"
        label="Nouveau mot de passe"
        value={password}
        onChange={(value) => {
          setPassword(value);
          passwordErrors.clear("password");
        }}
        autoComplete="new-password"
        error={passwordErrors.errors["password"]}
        describedBy="password-strength"
      />
      <PasswordStrength id="password-strength" password={password} />
      <PasswordField
        id="confirmation"
        label="Confirmation"
        value={confirmation}
        onChange={(value) => {
          setConfirmation(value);
          passwordErrors.clear("confirmation");
        }}
        autoComplete="new-password"
        error={passwordErrors.errors["confirmation"]}
      />
      {error && <FormAlert>{error}</FormAlert>}
      <SubmitButton busy={busy} disabled={expiry.expired}>
        {submitLabel}
      </SubmitButton>
    </form>
  );
}

export function ResetPasswordPage({ token }: { token: string | undefined }) {
  const navigate = useNavigate();
  const preview = useQuery(passwordResetQuery(token));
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
        expiresAt={preview.data?.expiresAt}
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
        expiresAt={pending.data?.expiresAt}
        onSubmit={async (password) => {
          const { user, expiresAt } = await authApi.activate(token, password);
          const googleLoginEnabled =
            queryClient.getQueryData<SessionData>(sessionQuery.queryKey)?.googleLoginEnabled ??
            false;
          queryClient.setQueryData(sessionQuery.queryKey, { user, expiresAt, googleLoginEnabled });
          await navigate({ to: "/" });
        }}
      />
    </AuthLayout>
  );
}
