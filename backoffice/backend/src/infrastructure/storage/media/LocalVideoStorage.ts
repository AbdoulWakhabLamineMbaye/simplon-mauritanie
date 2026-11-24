import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { VideoExtension } from "../../../domain/entities/media/Video.js";
import type { VideoStorage } from "../../../domain/services/media/VideoStorage.js";

/** Enregistre les vidéos dans le dossier des fichiers publics, servi sous `/uploads` (voir main.ts). */
export class LocalVideoStorage implements VideoStorage {
  constructor(private readonly directory: string) {}

  async save(bytes: Uint8Array, extension: VideoExtension): Promise<string> {
    // Le nom est généré ici : rien de ce que le navigateur envoie ne sert à construire un chemin sur le disque.
    const fileName = `${randomUUID()}.${extension}`;
    await mkdir(this.directory, { recursive: true });
    await writeFile(path.join(this.directory, fileName), bytes);
    return `/uploads/${fileName}`;
  }
}
