import type { VideoExtension } from "../../entities/media/Video.js";

export interface VideoStorage {
  /** Enregistre la vidéo et retourne son chemin public, de la forme `/uploads/<identifiant>.<extension>`. */
  save(bytes: Uint8Array, extension: VideoExtension): Promise<string>;
}
