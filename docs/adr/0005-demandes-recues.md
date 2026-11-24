# 0005 — Une boîte de réception pour tous les formulaires

**Contexte.** Le Sénégal avait quatre tables et quatre écrans (candidatures spontanées, emploi, formation, partenariats) plus les messages de contact, avec les mêmes besoins : statut, notes, export, corbeille, statistiques.

**Décision.** Une table `submissions` : identité commune (nom, e-mail, téléphone, objet) en colonnes, réponses propres au formulaire en JSON, statuts propres à chaque type. Les règles de chaque formulaire sont des **politiques** (stratégies) ; l'envoi suit un cas d'usage commun (anti-robot, pièces jointes, enregistrement, accusé de réception, notification). Les pièces jointes sont envoyées d'abord, stockées hors du dossier public, puis rattachées.

**Conséquences.** Un nouveau formulaire demande un schéma, une politique et des libellés, sans nouvel écran. Recherche, filtres, export et statistiques sont communs.
