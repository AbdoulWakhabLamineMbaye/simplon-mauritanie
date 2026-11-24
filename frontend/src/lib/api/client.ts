/** Erreur renvoyée par l'API : `{ error: { code, message } }` (voir docs/api.md). */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const trimSlash = (url: string) => url.replace(/\/+$/, "");

export const API_BASE_URL = trimSlash(import.meta.env["VITE_API_BASE_URL"] ?? "");

/**
 * Adresse de l'API selon l'endroit où le code s'exécute. Pendant le rendu serveur, l'API peut être jointe par
 * une adresse interne (réseau Docker, même machine) plus rapide que l'adresse publique.
 */
function apiOrigin(): string {
  if (typeof window !== "undefined") return API_BASE_URL;
  const internal = (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env?.["API_INTERNAL_URL"];
  return internal ? trimSlash(internal) : API_BASE_URL;
}

const NETWORK_ERROR =
  "Connexion au serveur impossible : vérifiez votre connexion internet, puis réessayez.";

/** Raison d'un échec quand le serveur n'a pas renvoyé de message : on la déduit du statut HTTP. */
function statusMessage(status: number) {
  if (status === 404) return "L’élément demandé est introuvable.";
  if (status === 413) return "Le fichier ou les données envoyés dépassent la taille autorisée.";
  if (status === 429) return "Trop de tentatives. Réessayez dans quelques minutes.";
  if (status >= 500)
    return "Le serveur est momentanément indisponible. Réessayez dans quelques instants.";
  return `Le serveur a refusé la requête (erreur ${status}).`;
}

function isErrorPayload(value: unknown): value is { error: { message: string; code?: string } } {
  if (typeof value !== "object" || value === null || !("error" in value)) return false;
  const error = (value as { error: unknown }).error;
  return (
    typeof error === "object" &&
    error !== null &&
    typeof (error as { message?: unknown }).message === "string"
  );
}

/**
 * Requête vers l'API publique. Le site vitrine n'envoie jamais de cookie : il n'a pas de session, seul le
 * back-office en a une.
 */
export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body !== undefined && typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${apiOrigin()}/api/v1${path}`, {
      ...init,
      headers,
      credentials: "omit",
    });
  } catch {
    throw new ApiError(NETWORK_ERROR, 0, "NETWORK_ERROR");
  }

  if (response.status === 204) return undefined as T;

  const payload: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    const error = isErrorPayload(payload) ? payload.error : undefined;
    throw new ApiError(
      error?.message ?? statusMessage(response.status),
      response.status,
      error?.code,
    );
  }
  return payload as T;
}

export const apiGet = <T>(path: string) => apiRequest<T>(path);

export const apiPost = <T>(path: string, body: unknown) =>
  apiRequest<T>(path, { method: "POST", body: JSON.stringify(body) });

/** Message à afficher pour une erreur quelconque (réseau, validation, serveur). */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "Une erreur inattendue s’est produite. Réessayez dans quelques instants.";
}
