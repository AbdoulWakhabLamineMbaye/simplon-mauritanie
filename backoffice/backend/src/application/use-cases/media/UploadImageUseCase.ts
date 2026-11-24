import { invalidImage } from "../../../domain/errors/DomainError.js";
import { detectImageExtension, MAX_IMAGE_BYTES } from "../../../domain/entities/media/Image.js";
import type { ImageStorage } from "../../../domain/services/media/ImageStorage.js";

export class UploadImageUseCase {
  private readonly storage: ImageStorage;

  constructor(storage: ImageStorage) {
    this.storage = storage;
  }

  /** Enregistre une image JPEG, PNG ou WebP et retourne son chemin public. */
  async execute(bytes: Uint8Array): Promise<string> {
    const extension = detectImageExtension(bytes);
    if (!extension || bytes.length > MAX_IMAGE_BYTES) throw invalidImage();

    return this.storage.save(bytes, extension);
  }
}
