import type { RequestHandler } from "express";
import type {
  ConsentStatsUseCase,
  ListConsentsUseCase,
  RecordConsentUseCase,
} from "../../../../application/use-cases/consents/ConsentUseCases.js";
import { recordConsentSchema } from "../../validators/audience/audienceSchemas.js";
import { pageRequestSchema } from "../../validators/shared/fields.js";

export interface ConsentUseCases {
  record: RecordConsentUseCase;
  list: ListConsentsUseCase;
  stats: ConsentStatsUseCase;
}

export class ConsentController {
  private readonly useCases: ConsentUseCases;

  constructor(useCases: ConsentUseCases) {
    this.useCases = useCases;
  }

  record: RequestHandler = async (req, res) => {
    await this.useCases.record.execute(recordConsentSchema.parse(req.body));
    res.status(201).json({ recorded: true });
  };

  list: RequestHandler = async (req, res) => {
    res.json(await this.useCases.list.execute(pageRequestSchema.parse(req.query)));
  };

  stats: RequestHandler = async (_req, res) => {
    res.json(await this.useCases.stats.execute());
  };
}
