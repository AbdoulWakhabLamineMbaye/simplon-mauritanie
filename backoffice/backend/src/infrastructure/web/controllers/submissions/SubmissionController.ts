import type { RequestHandler } from "express";
import { z } from "zod";
import type {
  DownloadAttachmentUseCase,
  UploadAttachmentUseCase,
} from "../../../../application/use-cases/submissions/AttachmentUseCases.js";
import type { ExportSubmissionsUseCase } from "../../../../application/use-cases/submissions/ExportSubmissionsUseCase.js";
import type {
  DeleteSubmissionUseCase,
  ListSubmissionsUseCase,
  OpenSubmissionUseCase,
  RestoreSubmissionUseCase,
  SubmissionStatsUseCase,
  TrashSubmissionsUseCase,
  UpdateSubmissionUseCase,
} from "../../../../application/use-cases/submissions/InboxUseCases.js";
import { SUBMISSION_BREAKDOWNS } from "../../../../application/use-cases/submissions/InboxUseCases.js";
import type { SubmissionInputs } from "../../../../application/use-cases/submissions/SubmissionInputs.js";
import type { SubmitFormUseCase } from "../../../../application/use-cases/submissions/SubmitFormUseCase.js";
import {
  SUBMISSION_FIELDS,
  SUBMISSION_VALUE_LABELS,
} from "../../../../application/use-cases/submissions/submissionFields.js";
import { invalidAttachment } from "../../../../domain/errors/DomainError.js";
import { MAX_ATTACHMENT_BYTES } from "../../../../domain/entities/media/Attachment.js";
import {
  SUBMISSION_KIND_LABELS,
  SUBMISSION_KINDS,
  SUBMISSION_STATUS_LABELS,
  SUBMISSION_STATUSES,
  type SubmissionKind,
} from "../../../../domain/entities/submissions/Submission.js";
import { HttpError } from "../../middlewares/errorHandler.js";
import { sendFile } from "../../sendFile.js";
import { pageRequestSchema, uuid } from "../../validators/shared/fields.js";
import {
  exportFormatSchema,
  FORM_ROUTES,
  SUBMISSION_FORM_SCHEMAS,
  submissionFilterSchema,
  submissionKindSchema,
  trashSubmissionsSchema,
  updateSubmissionSchema,
} from "../../validators/submissions/submissionSchemas.js";

export interface SubmissionUseCases {
  submit: SubmitFormUseCase;
  uploadAttachment: UploadAttachmentUseCase;
  downloadAttachment: DownloadAttachmentUseCase;
  list: ListSubmissionsUseCase;
  open: OpenSubmissionUseCase;
  update: UpdateSubmissionUseCase;
  trash: TrashSubmissionsUseCase;
  restore: RestoreSubmissionUseCase;
  delete: DeleteSubmissionUseCase;
  export: ExportSubmissionsUseCase;
  stats: SubmissionStatsUseCase;
}

const formRouteSchema = z.enum(Object.keys(FORM_ROUTES) as [keyof typeof FORM_ROUTES, ...(keyof typeof FORM_ROUTES)[]]);

export class SubmissionController {
  private readonly useCases: SubmissionUseCases;

  constructor(useCases: SubmissionUseCases) {
    this.useCases = useCases;
  }

  // --- Site public -----------------------------------------------------------------------------

  /** Envoi d'un formulaire : POST /forms/contact, /forms/candidature-formation… */
  submit: RequestHandler = async (req, res) => {
    const kind: SubmissionKind = FORM_ROUTES[formRouteSchema.parse(req.params["form"])];
    const { website, captchaToken, consent: _consent, ...input } = SUBMISSION_FORM_SCHEMAS[kind].parse(req.body);

    // Piège à robots rempli : on répond comme si tout s'était bien passé, sans rien enregistrer.
    if (website) {
      res.status(201).json({ received: true });
      return;
    }

    const submission = await this.useCases.submit.execute(kind, input as SubmissionInputs[typeof kind], {
      captchaToken,
      remoteIp: req.ip,
    });
    // Seule la référence est renvoyée : le site n'a pas besoin du reste.
    res.status(201).json({ received: true, reference: submission.id.slice(0, 8).toUpperCase() });
  };

  /** Envoi d'une pièce jointe PDF ; le nom d'origine est passé dans l'en-tête X-File-Name. */
  uploadAttachment: RequestHandler = async (req, res) => {
    if (!Buffer.isBuffer(req.body) || req.body.length > MAX_ATTACHMENT_BYTES) throw invalidAttachment();
    const rawName = req.get("X-File-Name");
    const attachment = await this.useCases.uploadAttachment.execute(
      req.body,
      rawName ? decodeURIComponent(rawName).slice(0, 255) : undefined,
    );
    res.status(201).json({ id: attachment.id, fileName: attachment.fileName, sizeBytes: attachment.sizeBytes });
  };

  // --- Back-office -------------------------------------------------------------------------------

  /** Types, statuts et libellés des réponses : le back-office construit ses écrans à partir de ce contrat. */
  meta: RequestHandler = (_req, res) => {
    res.json({
      kinds: SUBMISSION_KINDS.map((kind) => ({
        kind,
        label: SUBMISSION_KIND_LABELS[kind],
        statuses: SUBMISSION_STATUSES[kind].map((status) => ({ value: status, label: SUBMISSION_STATUS_LABELS[status] })),
        fields: SUBMISSION_FIELDS[kind],
        breakdowns: SUBMISSION_BREAKDOWNS[kind],
      })),
      valueLabels: SUBMISSION_VALUE_LABELS,
    });
  };

  list: RequestHandler = async (req, res) => {
    const { unread, ...filter } = submissionFilterSchema.parse(req.query);
    const page = await this.useCases.list.execute(
      { ...filter, unreadOnly: unread } as Parameters<ListSubmissionsUseCase["execute"]>[0],
      pageRequestSchema.parse(req.query),
    );
    res.json(page);
  };

  get: RequestHandler = async (req, res) => {
    res.json({ submission: await this.useCases.open.execute(uuid.parse(req.params["id"])) });
  };

  update: RequestHandler = async (req, res) => {
    const id = uuid.parse(req.params["id"]);
    res.json({ submission: await this.useCases.update.execute(id, updateSubmissionSchema.parse(req.body)) });
  };

  /** Mise à la corbeille d'une ou plusieurs demandes : `{ ids: [...] }`. */
  trash: RequestHandler = async (req, res) => {
    const { ids } = trashSubmissionsSchema.parse(req.body);
    res.json({ trashed: await this.useCases.trash.execute(ids) });
  };

  restore: RequestHandler = async (req, res) => {
    res.json({ submission: await this.useCases.restore.execute(uuid.parse(req.params["id"])) });
  };

  delete: RequestHandler = async (req, res) => {
    await this.useCases.delete.execute(uuid.parse(req.params["id"]));
    res.status(204).end();
  };

  /** `?kind=&format=csv|xlsx` plus les filtres de la liste. */
  export: RequestHandler = async (req, res) => {
    const kind = submissionKindSchema.parse(req.query["kind"]);
    const { unread, kind: _kind, ...filter } = submissionFilterSchema.parse(req.query);
    const file = await this.useCases.export.execute(
      kind,
      { ...filter, unreadOnly: unread } as Parameters<ExportSubmissionsUseCase["execute"]>[1],
      exportFormatSchema.parse(req.query["format"]),
    );
    sendFile(res, file);
  };

  stats: RequestHandler = async (req, res) => {
    const kind = req.query["kind"] === undefined ? undefined : submissionKindSchema.parse(req.query["kind"]);
    res.json(await this.useCases.stats.execute(kind));
  };

  downloadAttachment: RequestHandler = async (req, res) => {
    const { fileName, content } = await this.useCases.downloadAttachment.execute(
      uuid.parse(req.params["id"]),
      uuid.parse(req.params["attachmentId"]),
    );
    if (content.length === 0) throw new HttpError(404, "ATTACHMENT_NOT_FOUND", "Pièce jointe introuvable.");
    sendFile(res, { filename: fileName, contentType: "application/pdf", content: Buffer.from(content) });
  };
}
