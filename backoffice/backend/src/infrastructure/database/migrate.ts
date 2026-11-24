// Applique les migrations en attente sans démarrer l'API : `npm run db:migrate`.
// L'API les applique aussi d'elle-même à chaque démarrage (voir src/index.ts).
import { applyPendingMigrations } from "./migrator.js";

try {
  const applied = await applyPendingMigrations();
  for (const file of applied) console.log(`Migration appliquée : ${file}`);
  if (applied.length === 0) console.log("Base de données à jour : aucune migration à appliquer.");
} catch (err) {
  console.error("Migration en erreur :", err);
  process.exitCode = 1;
}
