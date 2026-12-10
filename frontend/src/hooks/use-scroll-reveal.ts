import { type RefObject, useEffect } from "react";

/** Blocs animés : les sections de la page et ceux marqués `data-scroll-reveal` (bloc newsletter…). */
const TARGETS = ":scope > *, [data-scroll-reveal]";
const PENDING = "scroll-reveal-pending";
const SHOWN = "scroll-reveal-in";

/**
 * Animation au défilement, pour toutes les pages : chaque bloc de `root` apparaît en fondu, avec une légère
 * montée, quand il entre à l'écran. Le contenu est rendu dès le serveur, visible sans JavaScript ; les blocs
 * déjà à l'écran au chargement ne sont pas animés, et rien ne bouge si le visiteur réduit les animations.
 * `key` relance l'observation quand la page change.
 */
export function useScrollReveal(root: RefObject<HTMLElement | null>, key: string) {
  useEffect(() => {
    const container = root.current;
    if (!container || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const elements = [
      ...container.querySelectorAll<HTMLElement>(TARGETS),
      ...document.querySelectorAll<HTMLElement>("[data-scroll-reveal]"),
    ].filter(
      (element, index, all) =>
        all.indexOf(element) === index && element.getBoundingClientRect().top >= window.innerHeight,
    );

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target as HTMLElement;
          observer.unobserve(element);
          element.classList.replace(PENDING, SHOWN);
          // Classe retirée à la fin : une transformation laissée en place gênerait les éléments fixes.
          // Les `animationend` des enfants (cartes `Reveal`…) remontent jusqu'ici : seul le sien compte.
          const done = (event: AnimationEvent) => {
            if (event.target !== element) return;
            element.classList.remove(SHOWN);
            element.removeEventListener("animationend", done);
          };
          element.addEventListener("animationend", done);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const element of elements) {
      element.classList.add(PENDING);
      observer.observe(element);
    }
    return () => {
      observer.disconnect();
      for (const element of elements) element.classList.remove(PENDING, SHOWN);
    };
  }, [root, key]);
}
