import type { RequestHandler } from "express";
import type { ExportActivityUseCase } from "../../../../application/use-cases/activity/ExportActivityUseCase.js";
import type { ListActivityUseCase } from "../../../../application/use-cases/activity/ListActivityUseCase.js";
import { sendFile } from "../../sendFile.js";
import { activityExportSchema, activityFilterSchema } from "../../validators/activity/activitySchemas.js";

export class ActivityController {
  private readonly listActivity: ListActivityUseCase;
  private readonly exportActivity: ExportActivityUseCase;

  constructor(listActivity: ListActivityUseCase, exportActivity: ExportActivityUseCase) {
    this.listActivity = listActivity;
    this.exportActivity = exportActivity;
  }

  /** `?limit=&offset=&actorId=&action=&entityType=&from=&to=` : une page du journal, du plus récent au plus ancien. */
  list: RequestHandler = async (req, res) => {
    res.json(await this.listActivity.execute(activityFilterSchema.parse(req.query)));
  };

  /** Mêmes filtres que la liste, plus `format=csv|xlsx`. */
  export: RequestHandler = async (req, res) => {
    const { format, ...criteria } = activityExportSchema.parse(req.query);
    sendFile(res, await this.exportActivity.execute(criteria, format));
  };
}
