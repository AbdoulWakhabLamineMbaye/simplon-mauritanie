import type { RequestHandler } from "express";
import type {
  DeleteSubscriberUseCase,
  ExportSubscribersUseCase,
  ListSubscribersUseCase,
  SubscribeUseCase,
  UnsubscribeUseCase,
  UpdateSubscriberUseCase,
} from "../../../../application/use-cases/newsletter/NewsletterUseCases.js";
import { captchaFailed } from "../../../../domain/errors/DomainError.js";
import type { CaptchaVerifier } from "../../../../domain/services/security/CaptchaVerifier.js";
import { sendFile } from "../../sendFile.js";
import {
  exportFormatSchema,
  subscribeSchema,
  unsubscribeSchema,
  updateSubscriberSchema,
} from "../../validators/audience/audienceSchemas.js";
import { uuid } from "../../validators/shared/fields.js";

export interface NewsletterUseCases {
  subscribe: SubscribeUseCase;
  unsubscribe: UnsubscribeUseCase;
  list: ListSubscribersUseCase;
  update: UpdateSubscriberUseCase;
  delete: DeleteSubscriberUseCase;
  export: ExportSubscribersUseCase;
}

export class NewsletterController {
  private readonly useCases: NewsletterUseCases;
  private readonly captcha: CaptchaVerifier;

  constructor(useCases: NewsletterUseCases, captcha: CaptchaVerifier) {
    this.useCases = useCases;
    this.captcha = captcha;
  }

  // Aucune donnée dans la réponse : le site public n'a besoin que de savoir que l'inscription a réussi.
  subscribe: RequestHandler = async (req, res) => {
    const { email, source, website, captchaToken } = subscribeSchema.parse(req.body);
    if (website) {
      res.status(201).json({ subscribed: true });
      return;
    }
    if (!(await this.captcha.verify(captchaToken, req.ip))) throw captchaFailed();
    await this.useCases.subscribe.execute(email, source);
    res.status(201).json({ subscribed: true });
  };

  // Même réponse que le lien soit valable ou non : elle ne révèle pas si une adresse est inscrite.
  unsubscribe: RequestHandler = async (req, res) => {
    await this.useCases.unsubscribe.execute(unsubscribeSchema.parse(req.body).token);
    res.status(204).end();
  };

  list: RequestHandler = async (_req, res) => {
    res.json({ subscribers: await this.useCases.list.execute() });
  };

  update: RequestHandler = async (req, res) => {
    const id = uuid.parse(req.params["id"]);
    const { isActive } = updateSubscriberSchema.parse(req.body);
    res.json({ subscriber: await this.useCases.update.execute(id, isActive) });
  };

  delete: RequestHandler = async (req, res) => {
    await this.useCases.delete.execute(uuid.parse(req.params["id"]));
    res.status(204).end();
  };

  /** Téléchargement de la liste : `?format=csv` ou `?format=xlsx`. */
  export: RequestHandler = async (req, res) => {
    sendFile(res, await this.useCases.export.execute(exportFormatSchema.parse(req.query["format"])));
  };
}
