import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { DocumentStorage } from "../../../domain/services/media/DocumentStorage.js";

/** Enregistre les documents PDF dans le dossier des fichiers publics, servi sous `/uploads` (voir main.ts). */
export class LocalDocumentStorage implements DocumentStorage {
  constructor(private readonly directory: string) {}

  async save(bytes: Uint8Array): Promise<string> {
    // Le nom est généré ici : rien de ce que le navigateur envoie ne sert à construire un chemin sur le disque.
    const fileName = `${randomUUID()}.pdf`;
    await mkdir(this.directory, { recursive: true });
    await writeFile(path.join(this.directory, fileName), bytes);
    return `/uploads/${fileName}`;
  }
}
