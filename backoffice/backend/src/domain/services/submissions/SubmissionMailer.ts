import type { SubmissionKind } from "../../entities/submissions/Submission.js";

export interface SubmissionAcknowledgementEmail {
  to: string;
  fullName: string;
  kind: SubmissionKind;
  /** Objet de la demande : formation, poste, sujet du message… */
  subject: string;
}

export interface SubmissionMailer {
  /** Accusé de réception envoyé au demandeur. Rejette si l'e-mail n'a pas pu être remis au serveur SMTP. */
  sendSubmissionAcknowledgement(email: SubmissionAcknowledgementEmail): Promise<void>;
}
