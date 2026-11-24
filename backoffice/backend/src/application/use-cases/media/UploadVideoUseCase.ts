import { invalidVideo } from "../../../domain/errors/DomainError.js";
import { detectVideoExtension, MAX_VIDEO_BYTES } from "../../../domain/entities/media/Video.js";
import type { VideoStorage } from "../../../domain/services/media/VideoStorage.js";

export class UploadVideoUseCase {
  private readonly storage: VideoStorage;

  constructor(storage: VideoStorage) {
    this.storage = storage;
  }

  /** Enregistre une vidéo MP4 ou WebM et retourne son chemin public. */
  async execute(bytes: Uint8Array): Promise<string> {
    const extension = detectVideoExtension(bytes);
    if (!extension || bytes.length > MAX_VIDEO_BYTES) throw invalidVideo();

    return this.storage.save(bytes, extension);
  }
}
