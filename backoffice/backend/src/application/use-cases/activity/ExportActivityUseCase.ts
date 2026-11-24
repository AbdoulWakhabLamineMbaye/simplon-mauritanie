import type { ActivityAction, ActivityEntityType } from "../../../domain/entities/activity/ActivityLog.js";
import type {
  ActivityLogCriteria,
  ActivityLogRepository,
} from "../../../domain/repositories/activity/ActivityLogRepository.js";
import { exportDate, toSpreadsheet, type ExportedFile, type ExportFormat } from "../../shared/export.js";

/** Au-delà, l'export est tronqué : il faut alors le restreindre par dates. */
export const MAX_EXPORTED_ACTIVITY = 20_000;

const ACTION_LABELS: Record<ActivityAction, string> = {
  create: "Création",
  update: "Modification",
  delete: "Suppression",
  restore: "Restauration",
  invite: "Invitation",
  activate: "Activation du compte",
  login: "Connexion",
  logout: "Déconnexion",
};

const ENTITY_LABELS: Record<ActivityEntityType, string> = {
  page_section: "Section de page",
  training: "Formation",
  training_category: "Catégorie de formation",
  intake: "Rentrée",
  project: "Projet",
  article: "Actualité",
  testimonial: "Témoignage",
  partner: "Partenaire",
  album: "Album",
  press_article: "Article de presse",
  faq: "Question fréquente",
  job_offer: "Offre d'emploi",
  promotion: "Pop-up / diapositive",
  submission: "Demande reçue",
  subscriber: "Abonné newsletter",
  user: "Utilisateur",
  profile: "Profil",
  password: "Mot de passe",
  session: "Session",
};

/** Export CSV ou Excel du journal d'activité, filtré comme la liste. */
export class ExportActivityUseCase {
  private readonly logs: ActivityLogRepository;

  constructor(logs: ActivityLogRepository) {
    this.logs = logs;
  }

  async execute(criteria: ActivityLogCriteria, format: ExportFormat, now = new Date()): Promise<ExportedFile> {
    const entries = await this.logs.findAll(criteria, MAX_EXPORTED_ACTIVITY);
    const rows = [
      ["Date (UTC)", "Auteur", "E-mail", "Action", "Élément", "Nom de l'élément", "Adresse IP"],
      ...entries.map((entry) => [
        exportDate.format(entry.createdAt),
        entry.actorName,
        entry.actorEmail,
        ACTION_LABELS[entry.action],
        ENTITY_LABELS[entry.entityType],
        entry.entityLabel,
        entry.ipAddress ?? "",
      ]),
    ];
    return toSpreadsheet(format, "journal-activite", "Journal", rows, now);
  }
}
