import {
  intakeClosed,
  intakeNotFound,
  invalidPhone,
  jobOfferClosed,
  jobOfferNotFound,
  trainingNotFound,
} from "../../../domain/errors/DomainError.js";
import { intakePhase } from "../../../domain/entities/intakes/Intake.js";
import { isJobOfferOpen } from "../../../domain/entities/jobs/JobOffer.js";
import {
  ENGAGEMENT_TYPE_LABELS,
  type SubmissionKind,
  type SubmissionValue,
} from "../../../domain/entities/submissions/Submission.js";
import { normalizePhone } from "../../../domain/entities/users/Phone.js";
import type {
  IntakeRepository,
  JobOfferRepository,
  TrainingRepository,
} from "../../../domain/repositories/content/ContentRepositories.js";
import type { SubmissionInputs } from "./SubmissionInputs.js";

/** Demande prête à être enregistrée : identité commune, objet, élément visé, réponses et pièces jointes. */
export interface PreparedSubmission {
  fullName: string;
  email: string;
  phone: string | null;
  subject: string;
  targetId: string | null;
  data: Record<string, SubmissionValue>;
  attachments: { id: string; role: string }[];
  /** La personne demande aussi à recevoir la newsletter. */
  newsletterOptIn?: boolean;
}

/**
 * Politique d'un formulaire : vérifie ses règles métier (rentrée ouverte, offre en cours…) et met ses
 * réponses en forme. Une politique par type de demande (stratégie) : en ajouter une n'oblige à modifier
 * ni le cas d'usage d'envoi, ni les autres formulaires.
 */
export interface SubmissionPolicy<I> {
  prepare(input: I, now: Date): Promise<PreparedSubmission>;
}

export type SubmissionPolicies = { [K in SubmissionKind]: SubmissionPolicy<SubmissionInputs[K]> };

function phoneOrThrow(raw: string): string {
  const phone = normalizePhone(raw);
  if (!phone) throw invalidPhone();
  return phone;
}

function optionalPhone(raw: string | null): string | null {
  return raw ? phoneOrThrow(raw) : null;
}

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export interface PolicyDependencies {
  intakes: IntakeRepository;
  trainings: TrainingRepository;
  jobOffers: JobOfferRepository;
}

export function createSubmissionPolicies({ intakes, trainings, jobOffers }: PolicyDependencies): SubmissionPolicies {
  return {
    contact: {
      async prepare(input) {
        return {
          fullName: input.fullName,
          email: normalizeEmail(input.email),
          phone: optionalPhone(input.phone),
          subject: input.subject,
          targetId: null,
          data: { message: input.message },
          attachments: [],
        };
      },
    },

    training_application: {
      // La candidature vise une rentrée ouverte, ou à défaut une formation publiée.
      async prepare(input, now) {
        let subject: string;
        let targetId: string;
        if (input.intakeId) {
          const intake = await intakes.findById(input.intakeId);
          if (!intake || intake.status !== "published") throw intakeNotFound();
          if (intakePhase(intake, now) !== "open") throw intakeClosed();
          subject = intake.title;
          targetId = intake.id;
        } else {
          const training = input.trainingId ? await trainings.findById(input.trainingId) : null;
          if (!training || training.status !== "published") throw trainingNotFound();
          subject = training.title;
          targetId = training.id;
        }

        const { intakeId: _intakeId, trainingId: _trainingId, email, phone, ...answers } = input;
        return {
          fullName: `${input.firstName} ${input.lastName}`.trim(),
          email: normalizeEmail(email),
          phone: phoneOrThrow(phone),
          subject,
          targetId,
          data: answers,
          attachments: [],
        };
      },
    },

    job_application: {
      async prepare(input, now) {
        const offer = await jobOffers.findById(input.jobOfferId);
        if (!offer || offer.status !== "published") throw jobOfferNotFound();
        if (!isJobOfferOpen(offer, now)) throw jobOfferClosed();

        return {
          fullName: input.fullName,
          email: normalizeEmail(input.email),
          phone: phoneOrThrow(input.phone),
          subject: offer.title,
          targetId: offer.id,
          data: { address: input.address, motivation: input.motivation },
          attachments: [
            { id: input.cvAttachmentId, role: "cv" },
            ...(input.coverLetterAttachmentId ? [{ id: input.coverLetterAttachmentId, role: "coverLetter" }] : []),
          ],
        };
      },
    },

    spontaneous_application: {
      async prepare(input) {
        return {
          fullName: input.fullName,
          email: normalizeEmail(input.email),
          phone: phoneOrThrow(input.phone),
          subject: input.desiredPosition || "Candidature spontanée",
          targetId: null,
          data: { address: input.address, desiredPosition: input.desiredPosition, message: input.message },
          attachments: [{ id: input.cvAttachmentId, role: "cv" }],
        };
      },
    },

    partnership_request: {
      async prepare(input) {
        const { email, phone, firstName, lastName, ...answers } = input;
        return {
          fullName: `${firstName} ${lastName}`.trim(),
          email: normalizeEmail(email),
          phone: phoneOrThrow(phone),
          subject: `${ENGAGEMENT_TYPE_LABELS[input.engagementType]} — ${input.organization}`,
          targetId: null,
          data: { firstName, lastName, ...answers },
          attachments: [],
          newsletterOptIn: input.newsletterOptIn,
        };
      },
    },
  };
}
