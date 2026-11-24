import { randomUUID } from "node:crypto";
import type { ImageExtension } from "../domain/entities/media/Image.js";
import type { VideoExtension } from "../domain/entities/media/Video.js";
import type { AttachmentStorage } from "../domain/services/media/AttachmentStorage.js";
import type { DocumentStorage } from "../domain/services/media/DocumentStorage.js";
import type { ImageStorage } from "../domain/services/media/ImageStorage.js";
import type { VideoStorage } from "../domain/services/media/VideoStorage.js";
import type { CaptchaVerifier } from "../domain/services/security/CaptchaVerifier.js";

// Stockages de fichiers en mémoire : les tests n'écrivent rien sur le disque.

export class InMemoryImageStorage implements ImageStorage {
  readonly saved = new Map<string, Uint8Array>();

  async save(bytes: Uint8Array, extension: ImageExtension): Promise<string> {
    const path = `/uploads/${randomUUID()}.${extension}`;
    this.saved.set(path, bytes);
    return path;
  }
}

export class InMemoryDocumentStorage implements DocumentStorage {
  readonly saved = new Map<string, Uint8Array>();

  async save(bytes: Uint8Array): Promise<string> {
    const path = `/uploads/${randomUUID()}.pdf`;
    this.saved.set(path, bytes);
    return path;
  }
}

export class InMemoryVideoStorage implements VideoStorage {
  readonly saved = new Map<string, Uint8Array>();

  async save(bytes: Uint8Array, extension: VideoExtension): Promise<string> {
    const path = `/uploads/${randomUUID()}.${extension}`;
    this.saved.set(path, bytes);
    return path;
  }
}

export class InMemoryAttachmentStorage implements AttachmentStorage {
  readonly files = new Map<string, Uint8Array>();

  async save(id: string, bytes: Uint8Array): Promise<void> {
    this.files.set(id, bytes);
  }

  async read(id: string): Promise<Uint8Array> {
    const file = this.files.get(id);
    if (!file) throw new Error(`Fichier ${id} introuvable`);
    return file;
  }

  async delete(id: string): Promise<void> {
    this.files.delete(id);
  }
}

/** Vérification anti-robot simulée : `accepts` décide de la réponse ; `tokens` garde les jetons reçus. */
export class FakeCaptchaVerifier implements CaptchaVerifier {
  accepts = true;
  readonly tokens: (string | undefined)[] = [];

  async verify(token: string | undefined): Promise<boolean> {
    this.tokens.push(token);
    return this.accepts;
  }
}
