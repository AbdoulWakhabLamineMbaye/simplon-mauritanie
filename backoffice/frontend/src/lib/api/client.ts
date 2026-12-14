import type { components } from "./schema";

/** Erreur de validation rattachée à un champ (`{ field: "email", message: "…" }`), selon le contrat. */
export type ApiFieldError = components["schemas"]["FieldError"];

/** Erreur renvoyée par l'API : `{ error: { code, message, fields? } }`. Le message est déjà rédigé pour l'utilisateur. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
    readonly fields: readonly ApiFieldError[] = [],
    /** Délai d'attente imposé par l'API (en-tête `Retry-After`), pour les 429. */
    readonly retryAfterSeconds?: number | undefined,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Émis quand l'API répond que la session n'existe plus : le back-office renvoie alors à la connexion. */
export const SESSION_EXPIRED_EVENT = "smr-admin:session-expired";

export const API_BASE_URL = (import.meta.env["VITE_API_BASE_URL"] ?? "").replace(/\/+$/, "");

const NETWORK_ERROR =
  "Connexion au serveur impossible : vérifiez votre connexion internet, puis réessayez.";

function statusMessage(status: number) {
  if (status === 401)
    return "Vous n’êtes pas connecté ou votre session a expiré. Reconnectez-vous.";
  if (status === 403) return "Vous n’avez pas les droits nécessaires pour cette action.";
  if (status === 404) return "L’élément demandé est introuvable.";
  if (status === 413) return "Le fichier ou les données envoyés dépassent la taille autorisée.";
  if (status === 429) return "Trop de tentatives. Réessayez dans quelques minutes.";
  if (status >= 500) return `Le serveur est momentanément indisponible (erreur ${status}).`;
  return `Le serveur a refusé la requête (erreur ${status}).`;
}

/**
 * Lit les erreurs par champ renvoyées par l'API, au format du contrat
 * (`docs/api.md`) : une liste `{ field, message }`. Tout le reste est ignoré,
 * pour ne pas masquer une divergence avec l'API.
 */
function parseFieldErrors(value: unknown): ApiFieldError[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const { field, message } = item as Record<string, unknown>;
    return typeof field === "string" && typeof message === "string" ? [{ field, message }] : [];
  });
}

/** Délai indiqué par l'API sur un 429 (en-tête `Retry-After`, en secondes ou en date HTTP). */
function parseRetryAfter(response: Response): number | undefined {
  const header = response.headers?.get?.("retry-after");
  if (!header) return undefined;
  const seconds = Number(header);
  if (Number.isFinite(seconds)) return seconds > 0 ? Math.ceil(seconds) : undefined;
  const deadline = Date.parse(header);
  if (Number.isNaN(deadline)) return undefined;
  const remaining = Math.ceil((deadline - Date.now()) / 1000);
  return remaining > 0 ? remaining : undefined;
}

async function toApiError(response: Response): Promise<ApiError> {
  const payload = (await response.json().catch(() => undefined)) as
    | {
        error?: { message?: unknown; code?: unknown; fields?: unknown };
      }
    | undefined;
  const message =
    typeof payload?.error?.message === "string"
      ? payload.error.message
      : statusMessage(response.status);
  const code = typeof payload?.error?.code === "string" ? payload.error.code : undefined;
  const fields = parseFieldErrors(payload?.error?.fields);
  if (code === "UNAUTHENTICATED") window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  return new ApiError(message, response.status, code, fields, parseRetryAfter(response));
}

async function send(path: string, init: RequestInit): Promise<Response> {
  try {
    // Le cookie de session (HttpOnly) accompagne chaque requête ; le JavaScript n'y a jamais accès.
    return await fetch(`${API_BASE_URL}/api/v1${path}`, { ...init, credentials: "include" });
  } catch {
    throw new ApiError(NETWORK_ERROR, 0, "NETWORK_ERROR");
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (typeof init.body === "string" && !headers.has("Content-Type"))
    headers.set("Content-Type", "application/json");

  const response = await send(path, { ...init, headers });
  if (!response.ok) throw await toApiError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string) => apiRequest<T>(path),
  post: <T>(path: string, body?: unknown) =>
    apiRequest<T>(path, {
      method: "POST",
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    }),
  put: <T>(path: string, body: unknown) =>
    apiRequest<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    apiRequest<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
  delete: (path: string) => apiRequest<void>(path, { method: "DELETE" }),
};

/** Envoie un fichier brut (image, PDF, vidéo) ; l'API renvoie son adresse publique. */
export async function uploadFile(
  kind: "images" | "documents" | "videos",
  file: File,
): Promise<string> {
  const { url } = await apiRequest<{ url: string }>(`/admin/uploads/${kind}`, {
    method: "POST",
    headers: { "Content-Type": file.type },
    body: file,
  });
  return url;
}

/** Télécharge un fichier produit par l'API (export, pièce jointe) sous le nom que le serveur lui donne. */
export async function downloadFile(path: string, fallbackName: string): Promise<void> {
  const response = await send(path, {});
  if (!response.ok) throw await toApiError(response);
  const disposition = response.headers.get("Content-Disposition") ?? "";
  const encoded = /filename\*=UTF-8''([^;]+)/.exec(disposition)?.[1];
  const plain = /filename="([^"]+)"/.exec(disposition)?.[1];
  const name = encoded ? decodeURIComponent(encoded) : (plain ?? fallbackName);
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

/** « moins d'une minute » ou « environ N minutes » : le délai à attendre après un 429. */
function formatRetryDelay(seconds: number): string {
  if (seconds < 60) return "moins d’une minute";
  const minutes = Math.ceil(seconds / 60);
  return `environ ${minutes} minute${minutes > 1 ? "s" : ""}`;
}

export function errorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return "Une erreur inattendue s’est produite. Réessayez.";
  // Après le quota de tentatives (par exemple 10 essais de connexion), indiquer le délai réel.
  if (error.code === "TOO_MANY_REQUESTS" && error.retryAfterSeconds) {
    return `Trop de tentatives. Réessayez dans ${formatRetryDelay(error.retryAfterSeconds)}.`;
  }
  return error.message;
}

/**
 * Erreurs de validation par champ, prêtes à afficher sous chaque champ fautif.
 * `prefix`, quand il est fourni, est retiré du nom des champs : l'enregistrement d'une section
 * envoie `{ content, status }`, l'API répond donc `content.titre` pour le champ `titre` du formulaire.
 */
export function apiFieldErrors(error: unknown, prefix?: string): Record<string, string> {
  if (!(error instanceof ApiError)) return {};
  const errors: Record<string, string> = {};
  for (const { field, message } of error.fields) {
    const name = prefix && field.startsWith(prefix) ? field.slice(prefix.length) : field;
    if (name && !(name in errors)) errors[name] = message;
  }
  return errors;
}

/** Retire les erreurs des champs modifiés (et de leurs sous-champs) dès que l'utilisateur corrige la saisie. */
export function withoutFieldErrors(
  errors: Record<string, string>,
  ...fields: string[]
): Record<string, string> {
  if (fields.length === 0) return errors;
  return Object.fromEntries(
    Object.entries(errors).filter(
      ([field]) => !fields.some((changed) => field === changed || field.startsWith(`${changed}.`)),
    ),
  );
}

/** Chaîne de requête à partir d'un objet, sans les valeurs vides. */
export function query(
  params: Record<string, string | number | boolean | undefined | null>,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "" && value !== false)
      search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}
