// Lecture d'une vidéo saisie dans le back-office : lien YouTube / Vimeo (lecteur intégré) ou fichier envoyé.

export type VideoSource = { type: "embed"; src: string } | { type: "file"; src: string };

const YOUTUBE = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/i;
const VIMEO = /vimeo\.com\/(?:video\/)?(\d+)/i;

/**
 * Source lisible par le site. YouTube passe par le domaine « nocookie » (pas de cookie publicitaire avant
 * lecture) ; la lecture démarre seule, puisque le visiteur vient de cliquer sur « Voir la vidéo ».
 */
export function videoSource(url: string): VideoSource {
  const youtube = url.match(YOUTUBE);
  if (youtube) {
    return {
      type: "embed",
      src: `https://www.youtube-nocookie.com/embed/${youtube[1]}?autoplay=1&rel=0`,
    };
  }
  const vimeo = url.match(VIMEO);
  if (vimeo) return { type: "embed", src: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1` };
  return { type: "file", src: url };
}
