import "dotenv/config";
import { z } from "zod";

// Liste d'origines séparées par des virgules, par exemple « https://simplon.mr,https://www.simplon.mr ».
const origins = z
  .string()
  .optional()
  .transform((value) => (value ?? "").split(",").map((origin) => origin.trim().replace(/\/+$/, "")).filter(Boolean))
  .pipe(z.array(z.url()));

const optionalEmail = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().email().optional(),
);

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),

    // Origine exacte du site vitrine et du back-office (jamais *) : ce sont les seules autorisées par CORS.
    SITE_URL: z.url(),
    BACKOFFICE_URL: z.url(),
    // Origines supplémentaires du site (www, préproduction…), séparées par des virgules.
    CORS_EXTRA_ORIGINS: origins,
    // Adresse publique de cette API, utilisée pour construire les liens des fichiers (défaut : http://localhost:PORT).
    PUBLIC_URL: z.url().optional(),
    // Nombre de proxys (nginx, hébergeur) devant l'API : nécessaire pour lire la vraie adresse IP des visiteurs.
    TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),

    // Fichiers publics envoyés depuis l'administration (images, PDF, vidéos), servis sous /uploads.
    UPLOAD_DIR: z.string().min(1).default("uploads"),
    // Pièces jointes des candidatures (CV, lettres) : privées, jamais servies directement.
    ATTACHMENTS_DIR: z.string().min(1).default("storage/attachments"),

    DB_HOST: z.string().min(1),
    DB_PORT: z.coerce.number().int().min(1).max(65535).default(3306),
    DB_NAME: z.string().min(1),
    DB_USER: z.string().min(1),
    DB_PASSWORD: z.string().min(1),
    DB_CONNECTION_LIMIT: z.coerce.number().int().min(1).max(100).default(10),

    // Envoi des e-mails : voir docs/email.md.
    SMTP_HOST: z.string().min(1),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
    SMTP_AUTH: z.stringbool().default(true),
    SMTP_USERNAME: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    // Chiffre la connexion avec STARTTLS (port 587). Le port 465 est toujours chiffré dès la connexion.
    SMTP_STARTTLS: z.stringbool().default(true),
    MAIL_FROM: z.string().min(1),

    // Durée de vie d'une session du back-office (8 heures par défaut) : passé ce délai, il faut se reconnecter.
    SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(24 * 30).default(8),

    // Connexion Google (OAuth) : vides, la connexion Google est indisponible. L'URI de redirection
    // à déclarer chez Google est PUBLIC_URL + /api/v1/auth/google/callback.
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),

    // Vérification anti-robot des formulaires publics (reCAPTCHA v3 ou Cloudflare Turnstile). Vide : désactivée.
    CAPTCHA_SECRET: z.string().optional(),
    CAPTCHA_VERIFY_URL: z.url().default("https://www.google.com/recaptcha/api/siteverify"),

    // Rapport d'audience Google Analytics 4 (Data API) : les trois variables vont ensemble, vides = rapport absent.
    GA4_PROPERTY_ID: z.string().trim().optional(),
    GA4_SERVICE_ACCOUNT_EMAIL: optionalEmail,
    GA4_SERVICE_ACCOUNT_PRIVATE_KEY: z.string().trim().optional(),
  })
  .refine((env) => !env.SMTP_AUTH || (env.SMTP_USERNAME && env.SMTP_PASSWORD), {
    path: ["SMTP_USERNAME"],
    message: "SMTP_USERNAME et SMTP_PASSWORD sont requis quand SMTP_AUTH vaut true",
  })
  .refine((env) => Boolean(env.GOOGLE_CLIENT_ID?.trim()) === Boolean(env.GOOGLE_CLIENT_SECRET?.trim()), {
    path: ["GOOGLE_CLIENT_ID"],
    message: "GOOGLE_CLIENT_ID et GOOGLE_CLIENT_SECRET sont requis ensemble (connexion Google)",
  })
  .refine(
    (env) => {
      const count = [
        env.GA4_PROPERTY_ID,
        env.GA4_SERVICE_ACCOUNT_EMAIL,
        env.GA4_SERVICE_ACCOUNT_PRIVATE_KEY,
      ].filter((value) => Boolean(value?.trim())).length;
      return count === 0 || count === 3;
    },
    {
      path: ["GA4_PROPERTY_ID"],
      message:
        "GA4_PROPERTY_ID, GA4_SERVICE_ACCOUNT_EMAIL et GA4_SERVICE_ACCOUNT_PRIVATE_KEY sont requis ensemble (rapport d'audience GA4)",
    },
  );

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Variables d'environnement invalides :\n" + z.prettifyError(parsed.error));
  process.exit(1);
}

const trimSlash = (url: string) => url.replace(/\/+$/, "");

export const env = {
  ...parsed.data,
  SITE_URL: trimSlash(parsed.data.SITE_URL),
  BACKOFFICE_URL: trimSlash(parsed.data.BACKOFFICE_URL),
  PUBLIC_URL: trimSlash(parsed.data.PUBLIC_URL ?? `http://localhost:${parsed.data.PORT}`),
  CAPTCHA_SECRET: parsed.data.CAPTCHA_SECRET?.trim() || undefined,
  GOOGLE_CLIENT_ID: parsed.data.GOOGLE_CLIENT_ID?.trim() || undefined,
  GOOGLE_CLIENT_SECRET: parsed.data.GOOGLE_CLIENT_SECRET?.trim() || undefined,
  GA4_PROPERTY_ID: parsed.data.GA4_PROPERTY_ID?.trim() || undefined,
  GA4_SERVICE_ACCOUNT_EMAIL: parsed.data.GA4_SERVICE_ACCOUNT_EMAIL?.trim() || undefined,
  GA4_SERVICE_ACCOUNT_PRIVATE_KEY:
    parsed.data.GA4_SERVICE_ACCOUNT_PRIVATE_KEY?.trim() || undefined,
};

/** Origines autorisées à appeler l'API depuis un navigateur. */
export const ALLOWED_ORIGINS = [...new Set([env.SITE_URL, env.BACKOFFICE_URL, ...env.CORS_EXTRA_ORIGINS])];

export const SESSION_COOKIE_NAME = "smr_session";
