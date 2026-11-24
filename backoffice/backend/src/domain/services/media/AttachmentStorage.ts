/** Stockage privé des pièces jointes des candidatures : jamais exposé en accès direct. */
export interface AttachmentStorage {
  save(id: string, bytes: Uint8Array): Promise<void>;
  /** Lève une erreur si le fichier n'existe pas. */
  read(id: string): Promise<Uint8Array>;
  /** Ne lève pas d'erreur si le fichier n'existe déjà plus. */
  delete(id: string): Promise<void>;
}
