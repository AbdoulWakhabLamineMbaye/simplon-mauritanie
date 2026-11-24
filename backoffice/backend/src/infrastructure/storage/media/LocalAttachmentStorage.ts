import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { AttachmentStorage } from "../../../domain/services/media/AttachmentStorage.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Enregistre les pièces jointes des candidatures dans un dossier privé, jamais servi en accès direct :
 * elles ne se téléchargent que depuis le back-office.
 */
export class LocalAttachmentStorage implements AttachmentStorage {
  constructor(private readonly directory: string) {}

  async save(id: string, bytes: Uint8Array): Promise<void> {
    await mkdir(this.directory, { recursive: true });
    await writeFile(this.pathOf(id), bytes);
  }

  async read(id: string): Promise<Uint8Array> {
    return readFile(this.pathOf(id));
  }

  async delete(id: string): Promise<void> {
    await rm(this.pathOf(id), { force: true });
  }

  /** L'identifiant est un UUID généré par l'API : tout autre format est refusé (aucun chemin arbitraire). */
  private pathOf(id: string): string {
    if (!UUID.test(id)) throw new Error(`Identifiant de pièce jointe invalide : ${id}`);
    return path.join(this.directory, `${id}.pdf`);
  }
}
