# Couverture fonctionnelle : de Simplon Sénégal à Simplon Mauritanie

Ce document met en regard chaque fonctionnalité des deux projets de refonte de Simplon Sénégal (site Angular `RefonteSiteSimplon`, back-office Laravel + Angular `Back-Office_RefonteSimplon`) et sa place dans Simplon Mauritanie.

## Pages du site vitrine

| Simplon Sénégal | Simplon Mauritanie | Contenu géré dans le back-office |
| --- | --- | --- |
| `/acceuil` | `/` | Sections : bannière, qui sommes-nous, formations, impact (chiffres), recruter nos talents, témoignages, projets, actualités, galerie et presse, partenaires, devenir partenaire ; pop-up et diaporama |
| `/fabrique` | `/la-fabrique` | Bannière inclinée, pédagogie, valeurs, impact en chiffres (cartes, photo, rapport à télécharger), processus de recrutement, nous rejoindre |
| `/offres` | `/la-fabrique/offres` et `/la-fabrique/offres/:slug` | Offres d'emploi (missions, profil, compétences, date limite) + candidature avec CV et lettre |
| Candidature spontanée | `/la-fabrique/candidature-spontanee` | Formulaire avec CV |
| `/formations`, `/formations/:slug` | `/formations` (filtre par catégorie), `/formations/:slug` | Formations, catégories, statistiques, étapes de candidature, FAQ |
| `/rentree` | `/rentrees` | Rentrées ouvertes / à venir (phase calculée depuis les dates), formulaire de candidature en 3 étapes, FAQ |
| `/partenaires` | `/partenariats` | Réseau d'entreprises, engagement solidaire, fabriques, partenaires par famille, formulaire en 3 étapes, FAQ |
| `/solutions` | `/nos-solutions` | Services, Simplon Business (campus workforce), FAQ |
| `/projets`, `/projets/:slug` | `/projets`, `/projets/:slug` | Projets (objectifs, résultats, galerie) |
| `/blogs`, `/blogs/:slug` | `/actualites` (filtre par rubrique), `/actualites/:slug` | Articles (corps structuré, galerie, lien « Voir plus ») |
| Galerie et pressbook (accueil) | `/mediatheque` | Bannière inclinée, galerie (« Tous » : les albums ; une catégorie : toutes ses photos en grille, visionneuse) et revue de presse |
| `/pages/faq` | `/faq` | Bannière inclinée, titre centré, toutes les questions sur deux colonnes (générales d'abord) |
| `/pages/contact` | `/contact` | Formulaire (sujets paramétrables), centres (adresse, horaires, carte) |
| Politique de cookies | `/mentions-legales`, `/politique-de-confidentialite` | Pages légales |
| `/pages/error-404` | Page 404 | — |

## Fonctions transverses du site

| Simplon Sénégal | Simplon Mauritanie |
| --- | --- |
| En-tête (logo, menu) paramétrable | Paramètres › Identité et En-tête (logos, bouton, bandeau d'annonce) |
| Pied de page paramétrable, réseaux sociaux | Paramètres › Pied de page (coordonnées, horaires, réseaux sociaux) |
| Appel à l'action newsletter | Bloc newsletter (Paramètres) + inscription avec e-mail de confirmation et lien de désinscription |
| Bandeau cookies paramétrable, preuves de consentement | Bandeau par catégories (mesure d'audience, contenus tiers), version, preuves enregistrées ; « Paramètres cookies » dans le pied de page pour revenir sur son choix |
| Pop-up de rentrée, diaporama de l'accueil | Pop-up et diaporama : fenêtre de diffusion, fréquence, délai, compte à rebours, image mobile |
| Mode sombre | Thème clair / sombre |
| Sélecteur de langue (traduction Google) | Même mécanisme : FR, AR, EN |
| Bouton retour en haut | Boutons flottants : WhatsApp (si renseigné) et retour en haut, dont le contour montre la progression dans la page |
| reCAPTCHA | reCAPTCHA v3 / Turnstile facultatif + piège à robots + limitation de débit |
| Préchargeur, squelettes | Rendu serveur (contenu présent dès le chargement) et préchargement au survol |
| Jeton public + proxy | Remplacé par des lectures publiques en cache et des écritures protégées (voir ADR 0007) |

## Back-office

| Simplon Sénégal | Simplon Mauritanie |
| --- | --- |
| Rôles SUPER_ADMIN, ADMIN, USER | Super administrateur, administrateur, éditeur, avec matrice de permissions |
| Connexion, mot de passe oublié, déconnexion | Idem + activation du compte par lien, changement de mot de passe, expiration de session |
| Utilisateurs : création, archivage, suppression | Équipe : invitation par e-mail, rôle, suspension, relance, suppression (dernier super admin protégé) |
| Une rubrique par section de page (≈ 40 écrans) | « Pages et sections » : un éditeur unique généré depuis le modèle de chaque section, avec aperçu de la saisie rendu par le site avant publication, passage direct à la section précédente/suivante de la même page sans revenir au catalogue, et rétablissement en un clic du contenu enregistré pour annuler les modifications locales ; chaque enregistrement conserve la version précédente, restaurable en un clic depuis l’historique de la section |
| Formations, compteurs, catégories | Collections Formations + Catégories ; chiffres intégrés aux sections |
| Rentrées en cours / à venir | Collection Rentrées (phase calculée) |
| Témoignages, projets, blog, partenaires, galerie, pressbook | Collections correspondantes |
| FAQ (page, rentrée, workforce) | Collection FAQ avec rubrique |
| Offres, missions, profils, compétences | Collection Offres d'emploi |
| Pop-up et diaporama | Collection Pop-up et diaporama |
| Formulaires : liste, statut, notes, export CSV/PDF, corbeille, suppression groupée, statistiques | Boîte de réception unifiée : filtres, recherche, statut propre à chaque formulaire, notes, pièces jointes, corbeille et restauration, suppression définitive, export CSV/Excel, statistiques |
| Abonnés newsletter : liste, export | Idem + désinscription / réinscription, effacement |
| Consentements cookies : statistiques | Statistiques par catégorie et par version |
| Journaux d'activité et de sessions | Journal unique : modifications, connexions et déconnexions (adresse IP), filtres, export |
| Notifications | Cloche + e-mail à chaque demande et nouvel abonné |
| Rapport Google Analytics | Tableau de bord interne (contenus, demandes, audience), dont les compteurs se rafraîchissent seuls toutes les 60 s sans recharger la page (les derniers chiffres restent affichés si un rafraîchissement échoue) ; rapport GA4 des 30 derniers jours (visites, pages vues, sources) via le port `AudienceAnalytics`, affiché avec `audience.manage` quand GA4 est configuré et rafraîchi toutes les 5 min |
| Évolution des demandes | Tableau de bord : demandes reçues par semaine et par type sur les 8 dernières semaines (lundi UTC), barres empilées à couleur fixe par type, légende et infobulle, alimentées par `GET /admin/dashboard` |

## Améliorations par rapport au Sénégal

- Un seul modèle de contenu par page au lieu de plus de soixante tables : ajout d'une section sans code d'API ni écran.
- Statuts brouillon / publié et auteur sur tous les contenus ; publication visible en direct sur le site.
- Pièces jointes privées (hors dossier public), purge automatique des fichiers de formulaires abandonnés.
- Référencement : rendu serveur, adresses lisibles stables, plan du site, données structurées.
- Accessibilité et performances : composants Radix, rendu serveur, images paresseuses.
- Tests automatisés sur les trois applications et intégration continue.
