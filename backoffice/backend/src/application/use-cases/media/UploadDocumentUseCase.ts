import { invalidDocument } from "../../../domain/errors/DomainError.js";
import { isPdf, MAX_DOCUMENT_BYTES } from "../../../domain/entities/media/Document.js";
import type { DocumentStorage } from "../../../domain/services/media/DocumentStorage.js";

export class UploadDocumentUseCase {
  private readonly storage: DocumentStorage;

  constructor(storage: DocumentStorage) {
    this.storage = storage;
  }

  /** Enregistre un document PDF et retourne son chemin public. */
  async execute(bytes: Uint8Array): Promise<string> {
    if (!isPdf(bytes) || bytes.length > MAX_DOCUMENT_BYTES) throw invalidDocument();

    return this.storage.save(bytes);
  }
}
