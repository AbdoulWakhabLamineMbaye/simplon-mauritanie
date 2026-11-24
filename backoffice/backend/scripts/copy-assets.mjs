// Étape du build : tsc ne copie que le code, pas les fichiers lus à l'exécution
// (fichiers .sql appliqués par dist/infrastructure/database/migrator.js).
import { cpSync } from "node:fs";

cpSync("src/infrastructure/database/migrations", "dist/infrastructure/database/migrations", { recursive: true });
