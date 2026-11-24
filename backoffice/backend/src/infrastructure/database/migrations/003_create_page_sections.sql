-- Contenu des sections de pages du site vitrine. Le modèle de chaque section (ses champs) est décrit dans
-- domain/entities/sections/SectionCatalog.ts ; la base ne stocke que le contenu validé, en JSON.
CREATE TABLE page_sections (
  page          VARCHAR(40)  NOT NULL,
  section_key   VARCHAR(40)  NOT NULL,
  content       JSON         NOT NULL,
  status        ENUM('draft', 'published') NOT NULL DEFAULT 'published',
  updated_by    CHAR(36)     NULL,
  updated_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (page, section_key),
  CONSTRAINT page_sections_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE SET NULL
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
