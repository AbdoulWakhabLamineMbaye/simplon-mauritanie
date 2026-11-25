export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

export const IMAGE_EXTENSIONS = ["jpg", "png", "webp"] as const;

export type ImageExtension = (typeof IMAGE_EXTENSIONS)[number];

/** Chemin d'une image enregistrée par l'API : seul ce format est accepté dans les contenus. */
export const IMAGE_PATH_PATTERN = /^\/uploads\/[0-9a-f-]{36}\.(?:jpg|png|webp)$/;

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  return signature.every((byte, index) => bytes[offset + index] === byte);
}

/**
 * Reconnaît le format d'une image à ses premiers octets. Le nom du fichier et le type annoncé par le
 * navigateur ne sont pas fiables : un fichier quelconque peut être renommé en « photo.png ».
 */
export function detectImageExtension(bytes: Uint8Array): ImageExtension | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "jpg";
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  // WebP : "RIFF", quatre octets de taille, puis "WEBP".
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return "webp";
  return null;
}
