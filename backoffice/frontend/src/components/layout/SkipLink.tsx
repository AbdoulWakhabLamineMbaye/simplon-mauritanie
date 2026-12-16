/**
 * Lien d'évitement vers le contenu principal, premier élément focusable des gabarits :
 * masqué visuellement (`sr-only`) jusqu'à la prise de focus au clavier, où il devient
 * visible en haut à gauche. La cible est le `<main id="contenu" tabIndex={-1}>` du
 * gabarit, pour que la tabulation suivante entre dans le contenu (menu latéral et
 * en-tête sautés). Même motif que le lien d'évitement du site vitrine.
 */
export function SkipLink() {
  return (
    <a
      href="#contenu"
      className="sr-only z-[60] rounded-lg bg-brand-accent px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:outline-none focus:ring-2 focus:ring-white"
    >
      Aller au contenu
    </a>
  );
}
