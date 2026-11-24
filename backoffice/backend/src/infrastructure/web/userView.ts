import { permissionsOf } from "../../domain/entities/users/Permissions.js";
import { toPublicUser, type User } from "../../domain/entities/users/User.js";
import { toPublicMediaUrl } from "./mediaUrls.js";

/** Utilisateur tel que l'API le renvoie : sans empreinte de mot de passe, avec l'adresse complète de sa photo. */
export function toUserView(user: User) {
  return { ...toPublicUser(user), photo: user.photo && toPublicMediaUrl(user.photo) };
}

/** Utilisateur de la session : de quoi afficher son nom et sa photo (menu du site, administration). */
export function toSessionUserView(user: User) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    // Le back-office adapte ses menus à ces permissions ; le serveur les vérifie de toute façon à chaque requête.
    permissions: permissionsOf(user.role),
    firstName: user.firstName,
    lastName: user.lastName,
    photo: user.photo && toPublicMediaUrl(user.photo),
  };
}
