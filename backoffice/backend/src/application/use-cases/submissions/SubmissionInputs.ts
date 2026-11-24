import type { EngagementType, SubmissionKind } from "../../../domain/entities/submissions/Submission.js";

// Réponses de chaque formulaire public, déjà validées par la couche web (validators/submissions).

export interface ContactInput {
  fullName: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
}

export interface TrainingApplicationInput {
  /** Rentrée visée ; à défaut, la formation visée. L'un des deux est obligatoire. */
  intakeId: string | null;
  trainingId: string | null;
  civility: "mme" | "m" | "other";
  firstName: string;
  lastName: string;
  /** Date au format AAAA-MM-JJ. */
  birthDate: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  currentStatus: "student" | "job_seeker" | "employee" | "intern" | "other";
  educationLevel: "none" | "bepc" | "bac" | "bac_2" | "licence" | "master" | "engineer" | "doctorate";
  school: string;
  experience: string;
  previousTrainings: string;
  available: boolean;
  constraints: string;
  motivation: string;
  project: string;
  skills: string;
  interests: string[];
}

export interface JobApplicationInput {
  jobOfferId: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  motivation: string;
  cvAttachmentId: string;
  coverLetterAttachmentId: string | null;
}

export interface SpontaneousApplicationInput {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  desiredPosition: string;
  message: string;
  cvAttachmentId: string;
}

export interface PartnershipRequestInput {
  engagementType: EngagementType;
  organization: string;
  firstName: string;
  lastName: string;
  position: string;
  email: string;
  phone: string;
  sector: string;
  message: string;
  /** Profils recherchés (recrutement). */
  profilesSought: string;
  /** Nombre de recrutements envisagés (recrutement). */
  headcount: number | null;
  /** Ville ou région (création d'une fabrique). */
  region: string;
  newsletterOptIn: boolean;
}

/** Réponses attendues pour chaque type de demande. */
export interface SubmissionInputs {
  contact: ContactInput;
  training_application: TrainingApplicationInput;
  job_application: JobApplicationInput;
  spontaneous_application: SpontaneousApplicationInput;
  partnership_request: PartnershipRequestInput;
}

export type SubmissionInput<K extends SubmissionKind> = SubmissionInputs[K];
