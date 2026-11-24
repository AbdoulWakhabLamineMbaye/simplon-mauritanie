-- Comptes de l'équipe, sessions du back-office, liens de réinitialisation et d'activation.
-- Un fichier appliqué ne se modifie plus : pour changer le schéma, ajouter un nouveau fichier.

CREATE TABLE users (
  id            CHAR(36)     NOT NULL,
  email         VARCHAR(254) NOT NULL,
  first_name    VARCHAR(100) NOT NULL DEFAULT '',
  last_name     VARCHAR(100) NOT NULL DEFAULT '',
  phone         VARCHAR(30)  NOT NULL DEFAULT '',
  -- Chemin de la photo de profil (/uploads/<identifiant>.<extension>), ou NULL.
  photo         VARCHAR(255) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('super_admin', 'admin', 'editor') NOT NULL DEFAULT 'editor',
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  -- NULL : compte en attente d'activation (le titulaire n'a pas encore choisi son mot de passe).
  activated_at  DATETIME(3)  NULL,
  created_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY users_email_key (email),
  KEY users_role_active_idx (role, is_active)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE sessions (
  id         CHAR(36)    NOT NULL,
  -- Seule l'empreinte SHA-256 du jeton est stockée : une fuite de la table ne permet pas de rejouer une session.
  token_hash CHAR(64)    NOT NULL,
  user_id    CHAR(36)    NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY sessions_token_hash_key (token_hash),
  KEY sessions_user_id_idx (user_id),
  KEY sessions_expires_at_idx (expires_at),
  CONSTRAINT sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE password_resets (
  id         CHAR(36)    NOT NULL,
  token_hash CHAR(64)    NOT NULL,
  user_id    CHAR(36)    NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY password_resets_token_hash_key (token_hash),
  KEY password_resets_user_id_idx (user_id),
  KEY password_resets_expires_at_idx (expires_at),
  CONSTRAINT password_resets_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE account_activations (
  id         CHAR(36)    NOT NULL,
  token_hash CHAR(64)    NOT NULL,
  user_id    CHAR(36)    NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY account_activations_token_hash_key (token_hash),
  KEY account_activations_user_id_idx (user_id),
  KEY account_activations_expires_at_idx (expires_at),
  CONSTRAINT account_activations_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
