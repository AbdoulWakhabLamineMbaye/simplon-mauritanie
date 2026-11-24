-- Toutes les collections publiables partagent les mêmes colonnes de publication :
-- status, published_at, published_by, created_by, created_at, updated_at (voir MysqlContentRepository).
-- Si le compte d'un auteur est supprimé, le contenu reste mais l'auteur n'est plus connu (ON DELETE SET NULL).

CREATE TABLE training_categories (
  id            CHAR(36)     NOT NULL,
  name          VARCHAR(100) NOT NULL,
  slug          VARCHAR(100) NOT NULL,
  description   VARCHAR(500) NOT NULL DEFAULT '',
  display_order INT          NOT NULL DEFAULT 0,
  created_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY training_categories_slug_key (slug)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE trainings (
  id             CHAR(36)      NOT NULL,
  slug           VARCHAR(100)  NOT NULL,
  title          VARCHAR(180)  NOT NULL,
  category_id    CHAR(36)      NULL,
  tag            VARCHAR(60)   NOT NULL DEFAULT '',
  summary        VARCHAR(600)  NOT NULL DEFAULT '',
  content        JSON          NOT NULL,
  icon           VARCHAR(40)   NULL,
  image_url      VARCHAR(255)  NULL,
  duration       VARCHAR(80)   NOT NULL DEFAULT '',
  format         ENUM('onsite', 'hybrid', 'online') NOT NULL DEFAULT 'onsite',
  location       VARCHAR(160)  NOT NULL DEFAULT '',
  skills         JSON          NOT NULL,
  careers        JSON          NOT NULL,
  prerequisites  JSON          NOT NULL,
  apply_url      VARCHAR(2048) NULL,
  is_featured    BOOLEAN       NOT NULL DEFAULT FALSE,
  display_order  INT           NOT NULL DEFAULT 0,
  status         ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
  published_at   DATETIME(3)   NULL,
  published_by   CHAR(36)      NULL,
  created_by     CHAR(36)      NULL,
  created_at     DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at     DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY trainings_slug_key (slug),
  KEY trainings_status_order_idx (status, display_order),
  KEY trainings_category_idx (category_id),
  CONSTRAINT trainings_category_fkey FOREIGN KEY (category_id) REFERENCES training_categories (id) ON DELETE SET NULL,
  CONSTRAINT trainings_published_by_fkey FOREIGN KEY (published_by) REFERENCES users (id) ON DELETE SET NULL,
  CONSTRAINT trainings_created_by_fkey FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Rentrées : sessions qui recrutent. La phase (à venir, ouverte, fermée) se déduit des dates.
CREATE TABLE intakes (
  id                    CHAR(36)      NOT NULL,
  title                 VARCHAR(180)  NOT NULL,
  training_id           CHAR(36)      NULL,
  description           VARCHAR(2000) NOT NULL DEFAULT '',
  image_url             VARCHAR(255)  NULL,
  campus                VARCHAR(160)  NOT NULL DEFAULT '',
  duration              VARCHAR(80)   NOT NULL DEFAULT '',
  application_opens_at  DATETIME(3)   NULL,
  application_closes_at DATETIME(3)   NULL,
  starts_at             DATETIME(3)   NULL,
  seats                 INT           NULL,
  apply_url             VARCHAR(2048) NULL,
  display_order         INT           NOT NULL DEFAULT 0,
  status                ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
  published_at          DATETIME(3)   NULL,
  published_by          CHAR(36)      NULL,
  created_by            CHAR(36)      NULL,
  created_at            DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at            DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY intakes_status_order_idx (status, display_order),
  CONSTRAINT intakes_training_fkey FOREIGN KEY (training_id) REFERENCES trainings (id) ON DELETE SET NULL,
  CONSTRAINT intakes_published_by_fkey FOREIGN KEY (published_by) REFERENCES users (id) ON DELETE SET NULL,
  CONSTRAINT intakes_created_by_fkey FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
