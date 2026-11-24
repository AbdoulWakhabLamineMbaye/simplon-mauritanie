export const MAX_DOCUMENT_BYTES = 30 * 1024 * 1024;

/** Chemin d'un document PDF enregistré par l'API : seul ce format est accepté dans les contenus. */
export const DOCUMENT_PATH_PATTERN = /^\/uploads\/[0-9a-f-]{36}\.pdf$/;

// Un fichier PDF commence par « %PDF- ».
const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d];

/**
 * Reconnaît un PDF à ses premiers octets. Le nom du fichier et le type annoncé par le navigateur ne
 * sont pas fiables : un fichier quelconque peut être renommé en « rapport.pdf ».
 */
export function isPdf(bytes: Uint8Array): boolean {
  return PDF_SIGNATURE.every((byte, index) => bytes[index] === byte);
}
