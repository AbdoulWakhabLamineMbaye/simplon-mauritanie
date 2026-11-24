-- Demandes reçues depuis les formulaires du site (contact, candidatures, partenariats).
CREATE TABLE submissions (
  id          CHAR(36)     NOT NULL,
  kind        VARCHAR(40)  NOT NULL,
  status      VARCHAR(20)  NOT NULL,
  full_name   VARCHAR(201) NOT NULL,
  email       VARCHAR(254) NOT NULL,
  phone       VARCHAR(30)  NULL,
  subject     VARCHAR(300) NOT NULL DEFAULT '',
  -- Rentrée, formation ou offre visée ; sans clé étrangère : la demande reste si l'élément est supprimé.
  target_id   CHAR(36)     NULL,
  data        JSON         NOT NULL,
  attachments JSON         NOT NULL,
  notes       TEXT         NOT NULL,
  read_at     DATETIME(3)  NULL,
  -- Corbeille : une demande supprimée reste restaurable jusqu'à sa suppression définitive.
  deleted_at  DATETIME(3)  NULL,
  created_at  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY submissions_inbox_idx (deleted_at, kind, created_at),
  KEY submissions_status_idx (kind, status),
  KEY submissions_email_idx (email)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Pièces jointes (CV, lettres) : fichiers privés, hors du dossier public des images.
CREATE TABLE attachments (
  id            CHAR(36)     NOT NULL,
  file_name     VARCHAR(120) NOT NULL,
  size_bytes    INT          NOT NULL,
  submission_id CHAR(36)     NULL,
  created_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY attachments_orphans_idx (submission_id, created_at),
  CONSTRAINT attachments_submission_fkey FOREIGN KEY (submission_id) REFERENCES submissions (id) ON DELETE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE newsletter_subscribers (
  id                      CHAR(36)     NOT NULL,
  -- Adresse en minuscules : l'unicité empêche d'inscrire deux fois la même personne.
  email                   VARCHAR(254) NOT NULL,
  is_active               BOOLEAN      NOT NULL DEFAULT TRUE,
  source                  VARCHAR(50)  NOT NULL DEFAULT 'site',
  -- Empreinte SHA-256 du jeton du lien de désinscription.
  unsubscribe_token_hash  CHAR(64)     NOT NULL,
  unsubscribed_at         DATETIME(3)  NULL,
  created_at              DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY newsletter_subscribers_email_key (email),
  UNIQUE KEY newsletter_subscribers_token_key (unsubscribe_token_hash),
  KEY newsletter_subscribers_created_at_idx (created_at)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Preuves de consentement aux cookies : aucun identifiant personnel, seulement l'identifiant aléatoire du navigateur.
CREATE TABLE cookie_consents (
  id             CHAR(36)    NOT NULL,
  visitor_id     CHAR(36)    NOT NULL,
  analytics      BOOLEAN     NOT NULL,
  marketing      BOOLEAN     NOT NULL,
  policy_version VARCHAR(20) NOT NULL,
  created_at     DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY cookie_consents_created_at_idx (created_at),
  KEY cookie_consents_visitor_idx (visitor_id)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
