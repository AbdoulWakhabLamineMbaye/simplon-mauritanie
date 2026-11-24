export interface DocumentStorage {
  /** Enregistre le document PDF et retourne son chemin public, de la forme `/uploads/<identifiant>.pdf`. */
  save(bytes: Uint8Array): Promise<string>;
}
