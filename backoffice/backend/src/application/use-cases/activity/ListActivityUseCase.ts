import type {
  ActivityLogFilter,
  ActivityLogPage,
  ActivityLogRepository,
} from "../../../domain/repositories/activity/ActivityLogRepository.js";

export class ListActivityUseCase {
  private readonly logs: ActivityLogRepository;

  constructor(logs: ActivityLogRepository) {
    this.logs = logs;
  }

  /** Une page du journal, du plus récent au plus ancien, filtrée par auteur, action ou type d'élément. */
  execute(filter: ActivityLogFilter): Promise<ActivityLogPage> {
    return this.logs.list(filter);
  }
}
