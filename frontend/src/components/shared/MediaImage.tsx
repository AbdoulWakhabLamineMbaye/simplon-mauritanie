import { ImageIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Image d'un contenu. Sans image (pas encore envoyée dans le back-office), un aplat aux couleurs de la marque
 * la remplace : la mise en page reste la même.
 */
export function MediaImage({
  src,
  alt,
  className,
  eager = false,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  if (!src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,var(--color-brand-green)_0%,transparent_45%),linear-gradient(135deg,var(--color-primary),oklch(0.36_0.07_210))] text-white/40",
          className,
        )}
      >
        <ImageIcon aria-hidden="true" className="size-10" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={cn("object-cover", className)}
    />
  );
}
