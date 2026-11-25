-- Vidéo facultative d'une diapositive du diaporama de l'accueil (bouton « Voir la vidéo ») :
-- fichier envoyé (/uploads/….mp4|webm) ou lien YouTube / Vimeo.
ALTER TABLE promotions
  ADD COLUMN video_url VARCHAR(2048) NULL AFTER cta_url;
