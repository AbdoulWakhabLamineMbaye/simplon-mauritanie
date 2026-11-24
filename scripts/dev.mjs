// Démarre tout l'environnement de développement en une commande : `npm run dev` (à la racine).
//  1. la base MySQL (conteneur Docker, voir backoffice/backend/docker-compose.yml) ;
//  2. l'API, le site vitrine et le back-office, dans ce terminal, chaque ligne préfixée par son application.
// Ctrl+C arrête les trois applications (la base reste démarrée : `npm run db:down --prefix backoffice/backend`).
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isWindows = process.platform === "win32";

const APPS = [
  { name: "api", dir: "backoffice/backend", color: 35 },
  { name: "site", dir: "frontend", color: 36 },
  { name: "admin", dir: "backoffice/frontend", color: 33 },
];

const paint = (color, text) => `\x1b[${color}m${text}\x1b[0m`;
const width = Math.max(...APPS.map((app) => app.name.length));

/** Lit une variable d'un fichier .env, sans dépendance. */
function readEnv(file, key) {
  try {
    const line = readFileSync(path.join(root, file), "utf8")
      .split(/\r?\n/)
      .find((l) => l.startsWith(`${key}=`));
    return line?.slice(key.length + 1).trim() || undefined;
  } catch {
    return undefined;
  }
}

// --- Vérifications -----------------------------------------------------------
const missing = APPS.filter(
  (app) => !existsSync(path.join(root, app.dir, "node_modules")),
);
if (missing.length > 0) {
  console.error(
    `Dépendances absentes (${missing.map((a) => a.dir).join(", ")}) : lancez d'abord npm run install:all`,
  );
  process.exit(1);
}
const missingEnv = APPS.filter(
  (app) => !existsSync(path.join(root, app.dir, ".env")),
);
if (missingEnv.length > 0) {
  console.error(
    `Fichier .env absent dans : ${missingEnv.map((a) => a.dir).join(", ")} (copiez le .env.example voisin)`,
  );
  process.exit(1);
}

// --- 1. Base de données --------------------------------------------------------
console.log(paint(1, "Démarrage de la base de données (Docker)…"));
const db = spawnSync(
  "npm",
  ["run", "db:up", "--prefix", "backoffice/backend"],
  {
    cwd: root,
    stdio: "inherit",
    shell: isWindows,
  },
);
if (db.status !== 0) {
  console.error("\nLa base n'a pas démarré. Docker Desktop est-il lancé ?");
  process.exit(1);
}

// --- 2. Les trois applications -------------------------------------------------
const children = [];
let stopping = false;

for (const app of APPS) {
  const child = spawn("npm", ["run", "dev"], {
    cwd: path.join(root, app.dir),
    shell: isWindows,
    env: { ...process.env, FORCE_COLOR: "1" },
  });
  const prefix = paint(app.color, `[${app.name.padEnd(width)}]`);
  for (const stream of [child.stdout, child.stderr]) {
    let buffer = "";
    stream.on("data", (chunk) => {
      buffer += chunk.toString();
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";
      for (const line of lines)
        if (line.trim()) console.log(`${prefix} ${line}`);
    });
  }
  child.on("exit", (code) => {
    if (!stopping)
      console.log(
        `${prefix} ${paint(31, `s'est arrêtée (code ${code ?? "?"})`)}`,
      );
  });
  children.push(child);
}

const apiPort = readEnv("backoffice/backend/.env", "PORT") ?? "3000";
setTimeout(() => {
  if (stopping) return;
  console.log(
    `\n${paint(1, "Adresses")}  site ${paint(36, "http://localhost:5173")}  ·  back-office ${paint(33, "http://localhost:5174")}  ·  API ${paint(35, `http://localhost:${apiPort}/api/v1/health`)}\n${paint(2, "Ctrl+C pour tout arrêter.")}\n`,
  );
}, 8000);

// --- Arrêt -------------------------------------------------------------------
// Sous Windows, tuer le shell ne tue pas ses enfants (les serveurs Vite garderaient leurs ports) :
// on arrête tout l'arbre de processus.
function stopAll() {
  if (stopping) return;
  stopping = true;
  console.log("\nArrêt des applications…");
  for (const child of children) {
    if (child.exitCode !== null || !child.pid) continue;
    if (isWindows)
      spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
        stdio: "ignore",
      });
    else child.kill("SIGTERM");
  }
  process.exit(0);
}
process.on("SIGINT", stopAll);
process.on("SIGTERM", stopAll);
