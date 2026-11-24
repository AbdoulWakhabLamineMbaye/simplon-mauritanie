import { randomUUID } from "node:crypto";
import { attachmentNotFound, invalidAttachment, submissionNotFound } from "../../../domain/errors/DomainError.js";
import { MAX_ATTACHMENT_BYTES, sanitizeAttachmentName, type Attachment } from "../../../domain/entities/media/Attachment.js";
import { isPdf } from "../../../domain/entities/media/Document.js";
import type { AttachmentRepository } from "../../../domain/repositories/media/AttachmentRepository.js";
import type { SubmissionRepository } from "../../../domain/repositories/submissions/SubmissionRepository.js";
import type { AttachmentStorage } from "../../../domain/services/media/AttachmentStorage.js";
import { logger } from "../../../utils/logger.js";

/** Site public : envoi d'un CV ou d'une lettre, avant l'envoi du formulaire qui y fait référence. */
export class UploadAttachmentUseCase {
  private readonly attachments: AttachmentRepository;
  private readonly storage: AttachmentStorage;

  constructor(attachments: AttachmentRepository, storage: AttachmentStorage) {
    this.attachments = attachments;
    this.storage = storage;
  }

  async execute(bytes: Uint8Array, originalName: string | undefined): Promise<Attachment> {
    if (!isPdf(bytes) || bytes.length > MAX_ATTACHMENT_BYTES) throw invalidAttachment();

    const id = randomUUID();
    await this.storage.save(id, bytes);
    return this.attachments.create({ id, fileName: sanitizeAttachmentName(originalName), sizeBytes: bytes.length });
  }
}

/** Back-office : téléchargement d'une pièce jointe, uniquement depuis la demande à laquelle elle appartient. */
export class DownloadAttachmentUseCase {
  private readonly submissions: SubmissionRepository;
  private readonly storage: AttachmentStorage;

  constructor(submissions: SubmissionRepository, storage: AttachmentStorage) {
    this.submissions = submissions;
    this.storage = storage;
  }

  async execute(submissionId: string, attachmentId: string): Promise<{ fileName: string; content: Uint8Array }> {
    const submission = await this.submissions.findById(submissionId);
    if (!submission) throw submissionNotFound();
    const attachment = submission.attachments.find(({ id }) => id === attachmentId);
    if (!attachment) throw attachmentNotFound();

    try {
      return { fileName: attachment.fileName, content: await this.storage.read(attachment.id) };
    } catch (cause) {
      logger.error(`Pièce jointe ${attachment.id} illisible :`, cause);
      throw attachmentNotFound();
    }
  }
}

/** Supprime les pièces jointes de formulaires abandonnés (jamais rattachées à une demande). */
export class PurgeOrphanAttachmentsUseCase {
  private readonly attachments: AttachmentRepository;
  private readonly storage: AttachmentStorage;

  constructor(attachments: AttachmentRepository, storage: AttachmentStorage) {
    this.attachments = attachments;
    this.storage = storage;
  }

  /** Retourne le nombre de fichiers supprimés. */
  async execute(olderThanMs = 24 * 60 * 60 * 1000, now = new Date()): Promise<number> {
    const orphans = await this.attachments.findOrphansBefore(new Date(now.getTime() - olderThanMs));
    if (orphans.length === 0) return 0;
    await Promise.all(orphans.map((file) => this.storage.delete(file.id)));
    await this.attachments.deleteMany(orphans.map((file) => file.id));
    return orphans.length;
  }
}
