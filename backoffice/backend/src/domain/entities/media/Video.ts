export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

export type VideoExtension = "mp4" | "webm";

/** Chemin d'une vidéo enregistrée par l'API : seul ce format est accepté dans les contenus. */
export const VIDEO_PATH_PATTERN = /^\/uploads\/[0-9a-f-]{36}\.(?:mp4|webm)$/;

// Un MP4 annonce « ftyp » à partir du 5e octet ; un WebM commence par l'en-tête EBML 1A 45 DF A3.
const MP4_SIGNATURE = [0x66, 0x74, 0x79, 0x70];
const WEBM_SIGNATURE = [0x1a, 0x45, 0xdf, 0xa3];

/**
 * Reconnaît une vidéo MP4 ou WebM à ses premiers octets. Le nom du fichier et le type annoncé par le
 * navigateur ne sont pas fiables : un fichier quelconque peut être renommé en « video.mp4 ».
 */
export function detectVideoExtension(bytes: Uint8Array): VideoExtension | null {
  if (MP4_SIGNATURE.every((byte, index) => bytes[index + 4] === byte)) return "mp4";
  if (WEBM_SIGNATURE.every((byte, index) => bytes[index] === byte)) return "webm";
  return null;
}
