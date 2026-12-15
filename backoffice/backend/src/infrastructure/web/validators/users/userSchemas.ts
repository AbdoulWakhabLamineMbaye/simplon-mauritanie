import { z } from "zod";
import { IMAGE_PATH_PATTERN } from "../../../../domain/entities/media/Image.js";
import { USER_ROLES } from "../../../../domain/entities/users/User.js";
import { toStoredMediaPath } from "../../mediaUrls.js";

const email = z.string().trim().max(254).pipe(z.email());
// La règle des mots de passe est vérifiée par les cas d'usage (voir domain/entities/users/Password.ts).
const password = z.string().min(1).max(128);
const role = z.enum(USER_ROLES);
const name = z.string().trim().min(1).max(100);
// Le pays et le format du numéro sont vérifiés par les cas d'usage (voir domain/entities/users/Phone.ts).
const phone = z.string().trim().min(1).max(30);

export const loginSchema = z.strictObject({
  email,
  // Pas de règle de longueur minimale ici : un mot de passe faux doit donner INVALID_CREDENTIALS, pas INVALID_INPUT.
  password: z.string().min(1).max(128),
});

export const forgotPasswordSchema = z.strictObject({ email });

// Pas de règle de longueur minimale ici : un mot de passe faux doit donner INVALID_CREDENTIALS, pas INVALID_INPUT.
export const refreshSessionSchema = z.strictObject({ password: z.string().min(1).max(128) });

export const resetPasswordSchema = z.strictObject({
  token: z.string().min(1).max(200),
  password,
});

export const activationTokenSchema = z.string().min(1).max(200);

export const activateAccountSchema = z.strictObject({
  token: activationTokenSchema,
  password,
});

// Seules les images envoyées via POST /admin/uploads/images sont acceptées comme photo de profil.
const photo = z.string().max(2048).transform(toStoredMediaPath).pipe(z.string().regex(IMAGE_PATH_PATTERN));

// Chacun modifie son nom, son téléphone et sa photo ; l'e-mail et le rôle restent du ressort des administrateurs.
export const updateProfileSchema = z
  .strictObject({
    firstName: name.optional(),
    lastName: name.optional(),
    phone: phone.optional(),
    photo: photo.nullable().optional(),
  })
  .refine((changes) => Object.values(changes).some((value) => value !== undefined));

export const changePasswordSchema = z.strictObject({
  currentPassword: z.string().min(1).max(128),
  newPassword: password,
});

// Pas de mot de passe : l'utilisateur le choisit lui-même depuis le lien d'activation reçu par e-mail.
export const createUserSchema = z.strictObject({
  email,
  firstName: name,
  lastName: name,
  phone,
  role,
});

export const updateUserSchema = z
  .strictObject({
    email: email.optional(),
    firstName: name.optional(),
    lastName: name.optional(),
    phone: phone.optional(),
    password: password.optional(),
    role: role.optional(),
    isActive: z.boolean().optional(),
  })
  .refine((changes) => Object.values(changes).some((value) => value !== undefined));

export const userIdSchema = z.uuid();
