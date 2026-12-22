-- Versions précédentes des sections de pages : chaque enregistrement qui remplace un contenu
-- différent archive l'état précédent ici, pour pouvoir le restaurer depuis l'éditeur.
-- `created_at` est la date de l'enregistrement archivé, pas celle de l'archivage.
CREATE TABLE page_section_versions (
  id          CHAR(36)     NOT NULL,
  page        VARCHAR(40)  NOT NULL,
  section_key VARCHAR(40)  NOT NULL,
  content     JSON         NOT NULL,
  status      ENUM('draft', 'published') NOT NULL DEFAULT 'published',
  updated_by  CHAR(36)     NULL,
  created_at  DATETIME(3)  NOT NULL,
  PRIMARY KEY (id),
  KEY page_section_versions_section_idx (page, section_key, created_at),
  CONSTRAINT page_section_versions_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE SET NULL
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
