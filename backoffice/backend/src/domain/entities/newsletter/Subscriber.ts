/** Personne inscrite à la newsletter depuis le site public. */
export interface Subscriber {
  id: string;
  /** Adresse e-mail en minuscules, unique. */
  email: string;
  /** `false` une fois la personne désinscrite. */
  isActive: boolean;
  /** Formulaire d'origine : « footer », « partnership-form »… */
  source: string;
  unsubscribedAt: Date | null;
  createdAt: Date;
}

export function normalizeSubscriberEmail(email: string): string {
  return email.trim().toLowerCase();
}
