import type { ActivityAction, ActivityEntityType } from "../../../domain/entities/activity/ActivityLog.js";

/** Ce qu'une requête de l'API fait sur la base, quand elle mérite d'être inscrite au journal. */
export interface ActivityTarget {
  action: ActivityAction;
  entityType: ActivityEntityType;
  entityId: string | null;
}

// Collections gérées depuis le back-office : /admin/<collection>[/<id>].
const COLLECTIONS: Record<string, ActivityEntityType> = {
  trainings: "training",
  "training-categories": "training_category",
  intakes: "intake",
  projects: "project",
  articles: "article",
  testimonials: "testimonial",
  partners: "partner",
  albums: "album",
  "press-articles": "press_article",
  faqs: "faq",
  "job-offers": "job_offer",
  promotions: "promotion",
  users: "user",
  submissions: "submission",
};

/** Nom affiché des éléments sans titre propre. */
export const FIXED_LABELS: Partial<Record<ActivityEntityType, string>> = {
  password: "Mot de passe",
  session: "Back-office",
};

/**
 * Traduit une requête en action du journal, ou `null` si elle ne modifie rien qui doive être suivi : lectures,
 * envois de fichiers (ils ne valent que par le contenu qui les utilise), marquage « lu », notifications.
 * `path` est relatif à /api/v1. Une rubrique ajoutée au back-office est suivie dès qu'elle est déclarée ici.
 */
export function describeActivity(method: string, path: string): ActivityTarget | null {
  const segments = path.split("/").filter(Boolean);

  if (method === "POST" && path === "/auth/login") return { action: "login", entityType: "session", entityId: null };
  // Retour de Google : la connexion réussie redirige (302) au lieu de répondre en JSON.
  if (method === "GET" && path === "/auth/google/callback") return { action: "login", entityType: "session", entityId: null };
  if (method === "POST" && path === "/auth/logout") return { action: "logout", entityType: "session", entityId: null };
  if (method === "POST" && path === "/auth/activate") return { action: "activate", entityType: "user", entityId: null };
  if (method === "PATCH" && path === "/me") return { action: "update", entityType: "profile", entityId: null };
  if (method === "POST" && path === "/me/password") return { action: "update", entityType: "password", entityId: null };

  if (segments[0] !== "admin") return null;
  const [, name, id, sub, subId, ...rest] = segments;
  if (!name || rest.length > 0) return null;

  // PUT /admin/pages/:page/sections/:key
  if (name === "pages") {
    return method === "PUT" && id && sub === "sections" && subId
      ? { action: "update", entityType: "page_section", entityId: `${id}.${subId}` }
      : null;
  }

  // PATCH | DELETE /admin/newsletter/subscribers/:id
  if (name === "newsletter") {
    if (id !== "subscribers" || !sub || subId) return null;
    if (method === "PATCH") return { action: "update", entityType: "subscriber", entityId: sub };
    if (method === "DELETE") return { action: "delete", entityType: "subscriber", entityId: sub };
    return null;
  }

  const entityType = COLLECTIONS[name];
  if (!entityType || subId) return null;

  if (!id) return method === "POST" ? { action: "create", entityType, entityId: null } : null;
  if (entityType === "submission" && id === "trash" && method === "POST") return { action: "delete", entityType, entityId: null };
  if (!sub) {
    if (method === "PATCH" || method === "PUT") return { action: "update", entityType, entityId: id };
    if (method === "DELETE") return { action: "delete", entityType, entityId: id };
    return null;
  }
  if (entityType === "submission" && sub === "restore" && method === "POST") return { action: "restore", entityType, entityId: id };
  if (entityType === "user" && sub === "invitation" && method === "POST") return { action: "invite", entityType, entityId: id };
  return null;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Nom lisible d'un élément (titre, nom, e-mail…), d'après l'objet renvoyé par l'API ou lu en base. */
export function activityLabel(entityType: ActivityEntityType, entity: unknown): string {
  if (typeof entity !== "object" || entity === null) return "";
  const fields = entity as Record<string, unknown>;

  switch (entityType) {
    case "user":
    case "profile":
      return `${text(fields["firstName"])} ${text(fields["lastName"])}`.trim() || text(fields["email"]);
    case "page_section":
      return [text(fields["page"]), text(fields["label"])].filter(Boolean).join(" › ");
    case "subscriber":
      return text(fields["email"]);
    case "submission": {
      if (typeof fields["trashed"] === "number") return `${fields["trashed"]} demande(s) mise(s) à la corbeille`;
      const name = text(fields["fullName"]);
      const subject = text(fields["subject"]);
      return subject ? `${name} — ${subject}` : name;
    }
    case "faq":
      return text(fields["question"]);
    default:
      return text(fields["title"]) || text(fields["fullName"]) || text(fields["name"]);
  }
}

/** L'élément contenu dans une réponse de l'API : `{ training: {…} }` donne la formation, sinon la réponse elle-même. */
export function entityFromResponse(body: unknown): unknown {
  if (typeof body !== "object" || body === null) return body;
  const values = Object.values(body);
  const [first] = values;
  return values.length === 1 && typeof first === "object" && first !== null ? first : body;
}
