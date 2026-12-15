import { Check, X } from "lucide-react";

import { passwordCriteria } from "@/lib/password";

/**
 * Indicateur de robustesse d'un mot de passe en cours de saisie : chaque critère de la règle
 * (longueur, majuscule, chiffre, caractère spécial) s'allume dès qu'il est rempli. Le statut
 * de chaque critère est aussi donné en texte, pour ne pas dépendre de la seule couleur.
 */
export function PasswordStrength({ password, id }: { password: string; id?: string | undefined }) {
  const criteria = passwordCriteria(password);
  const metCount = criteria.filter((criterion) => criterion.met).length;

  return (
    <div id={id} className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-foreground">Robustesse du mot de passe</span>
        <span className="tabular-nums text-muted-foreground">
          {metCount}/{criteria.length} critères
        </span>
      </div>
      <div aria-hidden="true" className="flex gap-1">
        {criteria.map((criterion) => (
          <span
            key={criterion.id}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              criterion.met ? "bg-success" : "bg-muted"
            }`}
          />
        ))}
      </div>
      <ul className="space-y-1">
        {criteria.map((criterion) => (
          <li
            key={criterion.id}
            className={`flex items-center gap-1.5 text-xs font-medium ${
              criterion.met ? "text-success" : "text-muted-foreground"
            }`}
          >
            {criterion.met ? (
              <Check aria-hidden="true" className="size-3.5 shrink-0" />
            ) : (
              <X aria-hidden="true" className="size-3.5 shrink-0" />
            )}
            <span>
              <span className="sr-only">
                {criterion.met ? "Critère rempli : " : "Critère non rempli : "}
              </span>
              {criterion.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
