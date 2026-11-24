import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ImageExtension } from "../../../domain/entities/media/Image.js";
import type { ImageStorage } from "../../../domain/services/media/ImageStorage.js";

/** Enregistre les images dans un dossier du serveur, servi ensuite sous `/uploads` (voir main.ts). */
export class LocalImageStorage implements ImageStorage {
  constructor(private readonly directory: string) {}

  async save(bytes: Uint8Array, extension: ImageExtension): Promise<string> {
    // Le nom est généré ici : rien de ce que le navigateur envoie ne sert à construire un chemin sur le disque.
    const fileName = `${randomUUID()}.${extension}`;
    await mkdir(this.directory, { recursive: true });
    await writeFile(path.join(this.directory, fileName), bytes);
    return `/uploads/${fileName}`;
  }
}
