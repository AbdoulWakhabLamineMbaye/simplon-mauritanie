// Valeurs par défaut pour que les tests tournent sans fichier .env (en CI par exemple).
// Aucun test ne se connecte à MySQL ni n'envoie d'e-mail : dépôts et messagerie sont remplacés par des versions en mémoire.
process.env["NODE_ENV"] = "test";
process.env["SITE_URL"] ??= "http://localhost:5173";
process.env["BACKOFFICE_URL"] ??= "http://localhost:5174";
process.env["DB_HOST"] ??= "127.0.0.1";
process.env["DB_NAME"] ??= "test";
process.env["DB_USER"] ??= "test";
process.env["DB_PASSWORD"] ??= "test";
process.env["SMTP_HOST"] ??= "127.0.0.1";
process.env["SMTP_USERNAME"] ??= "test";
process.env["SMTP_PASSWORD"] ??= "test";
process.env["MAIL_FROM"] ??= "test@example.com";
