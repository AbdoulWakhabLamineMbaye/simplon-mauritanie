import type { RequestHandler } from "express";
import { z } from "zod";
import type { ListNotificationsUseCase } from "../../../../application/use-cases/notifications/ListNotificationsUseCase.js";
import type { MarkNotificationsReadUseCase } from "../../../../application/use-cases/notifications/MarkNotificationsReadUseCase.js";
import { currentUser } from "../../middlewares/authenticate.js";

const notificationIdSchema = z.uuid();

export interface NotificationUseCases {
  list: ListNotificationsUseCase;
  markRead: MarkNotificationsReadUseCase;
}

/** Notifications de l'utilisateur connecté : chacun ne voit et ne marque que les siennes. */
export class NotificationController {
  private readonly useCases: NotificationUseCases;

  constructor(useCases: NotificationUseCases) {
    this.useCases = useCases;
  }

  list: RequestHandler = async (_req, res) => {
    res.json(await this.useCases.list.execute(currentUser(res).id));
  };

  markRead: RequestHandler = async (req, res) => {
    await this.useCases.markRead.markOne(notificationIdSchema.parse(req.params.id), currentUser(res).id);
    res.status(204).end();
  };

  markAllRead: RequestHandler = async (_req, res) => {
    await this.useCases.markRead.markAll(currentUser(res).id);
    res.status(204).end();
  };
}
