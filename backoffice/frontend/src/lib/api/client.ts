/** Erreur renvoyée par l'API : `{ error: { code, message } }`. Le message est déjà rédigé pour l'utilisateur. */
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

async function toApiError(response: Response): Promise<ApiError> {
  const payload = (await response.json().catch(() => undefined)) as
    { error?: { message?: unknown; code?: unknown } } | undefined;
  const message =
    typeof payload?.error?.message === "string"
      ? payload.error.message
      : statusMessage(response.status);
  const code = typeof payload?.error?.code === "string" ? payload.error.code : undefined;
  if (code === "UNAUTHENTICATED") window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  return new ApiError(message, response.status, code);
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

export function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Une erreur inattendue s’est produite. Réessayez.";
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
