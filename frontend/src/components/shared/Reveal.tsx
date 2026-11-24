import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Fait apparaître son contenu en fondu quand il entre à l'écran. Le contenu est rendu dès le serveur (SEO) ;
 * seule l'animation dépend du navigateur, et elle est désactivée si le visiteur réduit les animations.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");

  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Déjà visible au chargement : pas d'animation, pour ne pas faire clignoter le haut de page.
    if (element.getBoundingClientRect().top < window.innerHeight) return;

    setState("hidden");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setState("shown");
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={state === "shown" ? { animationDelay: `${delay}ms` } : undefined}
      className={cn(state === "hidden" && "opacity-0", state === "shown" && "reveal", className)}
    >
      {children}
    </div>
  );
}
