import type { ImageExtension } from "../../entities/media/Image.js";

export interface ImageStorage {
  /** Enregistre l'image et retourne son chemin public, de la forme `/uploads/<identifiant>.<extension>`. */
  save(bytes: Uint8Array, extension: ImageExtension): Promise<string>;
}
