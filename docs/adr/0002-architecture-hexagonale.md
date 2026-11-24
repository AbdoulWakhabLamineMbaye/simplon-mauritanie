# 0002 — Architecture hexagonale pour l'API

**Contexte.** L'API de Simplon Africa sépare domaine, cas d'usage et adaptateurs ; le back-office Laravel du Sénégal mêlait règles métier et contrôleurs.

**Décision.** Reprendre l'organisation d'Africa : `domain/` (entités, ports, erreurs, sans dépendance), `application/` (cas d'usage qui ne reçoivent que des ports), `infrastructure/` (MySQL, SMTP, disque, Express), une racine de composition (`main.ts`) et un point d'entrée (`index.ts`).

**Conséquences.** Le métier se teste sans base ni réseau (doubles en mémoire) ; changer d'adaptateur (stockage S3, autre SMTP, autre captcha) ne touche pas au métier. Le prix : quelques fichiers de plus par fonctionnalité, compensés par les briques génériques (ADR 0003 à 0005).
