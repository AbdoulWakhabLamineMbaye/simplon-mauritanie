import {
  SUBMISSION_KIND_LABELS,
  SUBMISSION_STATUS_LABELS,
  type SubmissionKind,
} from "../../../domain/entities/submissions/Submission.js";
import type { SubmissionFilter, SubmissionRepository } from "../../../domain/repositories/submissions/SubmissionRepository.js";
import { exportDate, toSpreadsheet, type ExportedFile, type ExportFormat } from "../../shared/export.js";
import { formatSubmissionValue, SUBMISSION_FIELDS } from "./submissionFields.js";

const FILE_NAMES: Record<SubmissionKind, string> = {
  contact: "messages-contact",
  training_application: "candidatures-formation",
  job_application: "candidatures-emploi",
  spontaneous_application: "candidatures-spontanees",
  partnership_request: "demandes-partenariat",
};

/** Export CSV ou Excel des demandes d'un type, avec une colonne par réponse du formulaire. */
export class ExportSubmissionsUseCase {
  private readonly submissions: SubmissionRepository;

  constructor(submissions: SubmissionRepository) {
    this.submissions = submissions;
  }

  async execute(
    kind: SubmissionKind,
    filter: Omit<SubmissionFilter, "kind">,
    format: ExportFormat,
    now = new Date(),
  ): Promise<ExportedFile> {
    const submissions = await this.submissions.findAll({ ...filter, kind });
    const fields = SUBMISSION_FIELDS[kind];
    const rows = [
      [
        "Reçue le (UTC)",
        "Statut",
        "Nom complet",
        "E-mail",
        "Téléphone",
        "Objet",
        ...fields.map(({ label }) => label),
        "Pièces jointes",
        "Notes internes",
      ],
      ...submissions.map((submission) => [
        exportDate.format(submission.createdAt),
        SUBMISSION_STATUS_LABELS[submission.status],
        submission.fullName,
        submission.email,
        submission.phone ?? "",
        submission.subject,
        ...fields.map(({ key }) => formatSubmissionValue(key, submission.data[key])),
        submission.attachments.map((file) => file.fileName).join(", "),
        submission.notes,
      ]),
    ];
    return toSpreadsheet(format, FILE_NAMES[kind], SUBMISSION_KIND_LABELS[kind].slice(0, 31), rows, now);
  }
}
