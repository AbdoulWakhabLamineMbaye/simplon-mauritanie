import type { RequestHandler } from "express";
import type { CreateUserUseCase } from "../../../../application/use-cases/users/CreateUserUseCase.js";
import type { DeleteUserUseCase } from "../../../../application/use-cases/users/DeleteUserUseCase.js";
import type { GetUserUseCase } from "../../../../application/use-cases/users/GetUserUseCase.js";
import type { ListUsersUseCase } from "../../../../application/use-cases/users/ListUsersUseCase.js";
import type { ResendInvitationUseCase } from "../../../../application/use-cases/users/ResendInvitationUseCase.js";
import type { UpdateUserUseCase } from "../../../../application/use-cases/users/UpdateUserUseCase.js";
import { currentUser } from "../../middlewares/authenticate.js";
import { toUserView } from "../../userView.js";
import { createUserSchema, updateUserSchema, userIdSchema } from "../../validators/users/userSchemas.js";

export interface UserUseCases {
  list: ListUsersUseCase;
  get: GetUserUseCase;
  create: CreateUserUseCase;
  update: UpdateUserUseCase;
  delete: DeleteUserUseCase;
  resendInvitation: ResendInvitationUseCase;
}

export class UserController {
  private readonly useCases: UserUseCases;

  constructor(useCases: UserUseCases) {
    this.useCases = useCases;
  }

  list: RequestHandler = async (_req, res) => {
    const users = await this.useCases.list.execute();
    res.json({ users: users.map(toUserView) });
  };

  get: RequestHandler = async (req, res) => {
    const user = await this.useCases.get.execute(userIdSchema.parse(req.params.id));
    res.json({ user: toUserView(user) });
  };

  create: RequestHandler = async (req, res) => {
    const user = await this.useCases.create.execute(currentUser(res), createUserSchema.parse(req.body));
    res.status(201).json({ user: toUserView(user) });
  };

  update: RequestHandler = async (req, res) => {
    const id = userIdSchema.parse(req.params.id);
    const user = await this.useCases.update.execute(currentUser(res), id, updateUserSchema.parse(req.body));
    res.json({ user: toUserView(user) });
  };

  // Nouveau lien d'activation pour un compte qui ne l'est pas encore (lien expiré ou e-mail perdu).
  resendInvitation: RequestHandler = async (req, res) => {
    const user = await this.useCases.resendInvitation.execute(userIdSchema.parse(req.params.id));
    res.json({ user: toUserView(user) });
  };

  delete: RequestHandler = async (req, res) => {
    await this.useCases.delete.execute(currentUser(res), userIdSchema.parse(req.params.id));
    res.status(204).end();
  };
}
