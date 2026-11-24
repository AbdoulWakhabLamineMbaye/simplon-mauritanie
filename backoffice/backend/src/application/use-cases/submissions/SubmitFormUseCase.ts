import { attachmentAlreadyUsed, attachmentNotFound, captchaFailed } from "../../../domain/errors/DomainError.js";
import {
  initialStatus,
  SUBMISSION_KIND_LABELS,
  type Submission,
  type SubmissionAttachment,
  type SubmissionKind,
} from "../../../domain/entities/submissions/Submission.js";
import type { AttachmentRepository } from "../../../domain/repositories/media/AttachmentRepository.js";
import type { SubmissionRepository } from "../../../domain/repositories/submissions/SubmissionRepository.js";
import type { AdminNotifier } from "../../../domain/services/notifications/AdminNotifier.js";
import type { CaptchaVerifier } from "../../../domain/services/security/CaptchaVerifier.js";
import type { SubmissionMailer } from "../../../domain/services/submissions/SubmissionMailer.js";
import { logger } from "../../../utils/logger.js";
import type { SubmissionInputs } from "./SubmissionInputs.js";
import type { SubmissionPolicies } from "./SubmissionPolicies.js";

/** Contexte de la requête, utile à la vérification anti-robot. */
export interface SubmissionContext {
  captchaToken?: string | undefined;
  remoteIp?: string | undefined;
}

export interface SubmitFormDependencies {
  submissions: SubmissionRepository;
  attachments: AttachmentRepository;
  policies: SubmissionPolicies;
  captcha: CaptchaVerifier;
  mailer: SubmissionMailer;
  notifier: AdminNotifier;
  /** Inscrit à la newsletter une personne qui l'a demandé dans le formulaire ; ne rejette jamais. */
  subscribeToNewsletter: (email: string, source: string) => Promise<void>;
}

/**
 * Envoi d'un formulaire du site vitrine. Étapes communes à tous les formulaires : vérification anti-robot,
 * règles du formulaire (politique), pièces jointes, enregistrement, accusé de réception au demandeur et
 * notification de l'équipe. Les deux dernières ne font jamais échouer l'envoi : la demande est déjà enregistrée.
 */
export class SubmitFormUseCase {
  private readonly deps: SubmitFormDependencies;

  constructor(deps: SubmitFormDependencies) {
    this.deps = deps;
  }

  async execute<K extends SubmissionKind>(
    kind: K,
    input: SubmissionInputs[K],
    context: SubmissionContext = {},
    now = new Date(),
  ): Promise<Submission> {
    const { submissions, attachments, policies, captcha, mailer, notifier } = this.deps;

    if (!(await captcha.verify(context.captchaToken, context.remoteIp))) throw captchaFailed();

    const policy = policies[kind] as SubmissionPolicies[K];
    const prepared = await policy.prepare(input, now);
    const files = await this.resolveAttachments(prepared.attachments);

    const submission = await submissions.create({
      kind,
      status: initialStatus(kind),
      fullName: prepared.fullName,
      email: prepared.email,
      phone: prepared.phone,
      subject: prepared.subject,
      targetId: prepared.targetId,
      data: prepared.data,
      attachments: files,
    });
    if (files.length > 0) await attachments.linkToSubmission(files.map((file) => file.id), submission.id);

    if (prepared.newsletterOptIn) await this.deps.subscribeToNewsletter(submission.email, kind);

    await mailer
      .sendSubmissionAcknowledgement({
        to: submission.email,
        fullName: submission.fullName,
        kind,
        subject: submission.subject,
      })
      .catch((cause: unknown) => logger.error(`Accusé de réception à ${submission.email} impossible :`, cause));

    await notifier.notify({
      type: "submission",
      title: `${SUBMISSION_KIND_LABELS[kind]} reçue`,
      body: `${submission.fullName} — ${submission.subject}`,
      entityId: submission.id,
    });

    return submission;
  }

  /** Chaque pièce jointe doit exister et ne pas appartenir déjà à une autre demande. */
  private async resolveAttachments(requested: { id: string; role: string }[]): Promise<SubmissionAttachment[]> {
    if (requested.length === 0) return [];
    const found = new Map(
      (await this.deps.attachments.findByIds(requested.map(({ id }) => id))).map((file) => [file.id, file]),
    );
    return requested.map(({ id, role }) => {
      const file = found.get(id);
      if (!file) throw attachmentNotFound();
      if (file.submissionId !== null) throw attachmentAlreadyUsed();
      return { id, role, fileName: file.fileName, sizeBytes: file.sizeBytes };
    });
  }
}
