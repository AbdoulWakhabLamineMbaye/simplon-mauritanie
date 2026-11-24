import type { SluggedContentItem } from "../shared/Publication.js";

export const CONTRACT_TYPES = ["cdi", "cdd", "internship", "freelance", "volunteer"] as const;

export type ContractType = (typeof CONTRACT_TYPES)[number];

export const MAX_JOB_LIST_ITEMS = 15;

/** Offre d'emploi ou de stage de La Fabrique (formateur·rice, chargé·e de projet…). */
export interface JobOfferFields {
  title: string;
  summary: string;
  description: string;
  contractType: ContractType;
  location: string;
  duration: string;
  startsOn: Date | null;
  /** Date limite de candidature ; passé ce jour, l'offre disparaît du site. */
  deadline: Date | null;
  imageUrl: string | null;
  missions: string[];
  /** Profil recherché. */
  profile: string[];
  skills: string[];
}

export type JobOffer = SluggedContentItem<JobOfferFields>;

/** Une offre accepte des candidatures jusqu'à la fin du jour de sa date limite (UTC). */
export function isJobOfferOpen(offer: Pick<JobOfferFields, "deadline">, now: Date): boolean {
  if (!offer.deadline) return true;
  const endOfDeadline = new Date(offer.deadline);
  endOfDeadline.setUTCHours(23, 59, 59, 999);
  return now <= endOfDeadline;
}
