// Applique les fichiers .sql du dossier migrations/ qui ne l'ont pas encore été.
// Les fichiers sont exécutés dans l'ordre alphabétique (001_..., 002_...) et enregistrés dans schema_migrations.
// Un fichier déjà appliqué ne doit plus être modifié : pour changer le schéma, ajouter un nouveau fichier.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import mysql, { type RowDataPacket } from "mysql2/promise";
import { connectionConfig } from "./mysql.js";

const migrationsDir = path.join(import.meta.dirname, "migrations");

/** Applique les migrations en attente et retourne le nom des fichiers appliqués. */
export async function applyPendingMigrations(): Promise<string[]> {
  // Connexion dédiée : un fichier de migration contient plusieurs instructions, ce que le pool de l'API n'autorise pas.
  const connection = await mysql.createConnection({ ...connectionConfig, multipleStatements: true });

  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name       VARCHAR(255) NOT NULL,
        applied_at DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        PRIMARY KEY (name)
      )
    `);

    const [rows] = await connection.query<RowDataPacket[]>("SELECT name FROM schema_migrations");
    const applied = new Set(rows.map((row) => row.name as string));

    const files = (await readdir(migrationsDir)).filter((file) => file.endsWith(".sql")).sort();
    const pending = files.filter((file) => !applied.has(file));

    for (const file of pending) {
      await connection.query(await readFile(path.join(migrationsDir, file), "utf8"));
      await connection.query("INSERT INTO schema_migrations (name) VALUES (?)", [file]);
    }

    return pending;
  } finally {
    await connection.end();
  }
}
