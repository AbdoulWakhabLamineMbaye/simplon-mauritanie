import type { RequestHandler } from "express";
import type { ChangePasswordUseCase } from "../../../../application/use-cases/users/ChangePasswordUseCase.js";
import type { GetUserUseCase } from "../../../../application/use-cases/users/GetUserUseCase.js";
import type { UpdateProfileUseCase } from "../../../../application/use-cases/users/UpdateProfileUseCase.js";
import { currentUser } from "../../middlewares/authenticate.js";
import { setSessionCookie } from "../../sessionCookie.js";
import { toUserView } from "../../userView.js";
import { changePasswordSchema, updateProfileSchema } from "../../validators/users/userSchemas.js";

export interface ProfileUseCases {
  get: GetUserUseCase;
  update: UpdateProfileUseCase;
  changePassword: ChangePasswordUseCase;
}

/** Profil de l'utilisateur connecté : chacun ne voit et ne modifie que le sien. */
export class ProfileController {
  private readonly useCases: ProfileUseCases;

  constructor(useCases: ProfileUseCases) {
    this.useCases = useCases;
  }

  get: RequestHandler = async (_req, res) => {
    res.json({ user: toUserView(await this.useCases.get.execute(currentUser(res).id)) });
  };

  update: RequestHandler = async (req, res) => {
    const user = await this.useCases.update.execute(currentUser(res).id, updateProfileSchema.parse(req.body));
    res.json({ user: toUserView(user) });
  };

  changePassword: RequestHandler = async (req, res) => {
    const session = await this.useCases.changePassword.execute(
      currentUser(res).id,
      changePasswordSchema.parse(req.body),
    );
    // Les autres sessions sont fermées ; celle-ci est remplacée par une nouvelle pour rester connecté.
    setSessionCookie(res, session.token, session.expiresAt);
    res.json({ expiresAt: session.expiresAt });
  };
}
