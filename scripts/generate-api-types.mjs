import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const input = path.join(root, "backoffice/backend/openapi.yaml");
const cli = path.join(root, "backoffice/frontend/node_modules/openapi-typescript/bin/cli.js");
const outputs = [
  path.join(root, "backoffice/frontend/src/lib/api/schema.d.ts"),
  path.join(root, "frontend/src/lib/api/schema.d.ts"),
];
const check = process.argv.includes("--check");

if (!existsSync(cli)) {
  console.error(
    "openapi-typescript introuvable : lancez d'abord `npm ci --prefix backoffice/frontend`.",
  );
  process.exit(1);
}

for (const output of outputs) {
  const args = [cli, input, "-o", output, ...(check ? ["--check"] : [])];
  const result = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (result.status !== 0) {
    if (check) {
      console.error(
        "Types API non générés à jour depuis backoffice/backend/openapi.yaml : " +
          "lancez `npm run generate:api-types` puis committez les fichiers générés.",
      );
    }
    process.exit(result.status ?? 1);
  }
}
