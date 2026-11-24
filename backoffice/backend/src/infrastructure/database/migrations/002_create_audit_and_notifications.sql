-- Journal des actions faites depuis le back-office (modifications, connexions). L'auteur est recopié
-- (nom, e-mail) sans clé étrangère : le journal reste lisible après la suppression de son compte.
CREATE TABLE activity_logs (
  id           CHAR(36)     NOT NULL,
  actor_id     CHAR(36)     NULL,
  actor_name   VARCHAR(201) NOT NULL,
  actor_email  VARCHAR(254) NOT NULL,
  action       VARCHAR(20)  NOT NULL,
  entity_type  VARCHAR(40)  NOT NULL,
  entity_id    VARCHAR(64)  NULL,
  entity_label VARCHAR(255) NOT NULL,
  -- Renseignée pour les connexions et déconnexions uniquement.
  ip_address   VARCHAR(45)  NULL,
  created_at   DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY activity_logs_created_at_idx (created_at),
  KEY activity_logs_actor_id_idx (actor_id),
  KEY activity_logs_entity_idx (entity_type, created_at)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Notifications du back-office (nouvelle demande, nouvel abonné…), une ligne par destinataire.
CREATE TABLE notifications (
  id           CHAR(36)     NOT NULL,
  recipient_id CHAR(36)     NOT NULL,
  type         VARCHAR(40)  NOT NULL,
  title        VARCHAR(200) NOT NULL,
  body         VARCHAR(500) NOT NULL,
  entity_id    VARCHAR(64)  NULL,
  read_at      DATETIME(3)  NULL,
  created_at   DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY notifications_recipient_created_idx (recipient_id, created_at),
  CONSTRAINT notifications_recipient_id_fkey FOREIGN KEY (recipient_id) REFERENCES users (id) ON DELETE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
