import type { Attachment } from "../../entities/media/Attachment.js";

export interface NewAttachment {
  id: string;
  fileName: string;
  sizeBytes: number;
}

export interface AttachmentRepository {
  create(attachment: NewAttachment): Promise<Attachment>;
  findById(id: string): Promise<Attachment | null>;
  findByIds(ids: string[]): Promise<Attachment[]>;
  /** Rattache les pièces jointes à la demande envoyée. */
  linkToSubmission(ids: string[], submissionId: string): Promise<void>;
  /** Pièces jointes jamais rattachées à une demande et envoyées avant `date` : le formulaire a été abandonné. */
  findOrphansBefore(date: Date): Promise<Attachment[]>;
  deleteMany(ids: string[]): Promise<void>;
}
