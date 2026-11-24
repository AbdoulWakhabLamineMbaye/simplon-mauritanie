import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Largeur de lecture commune à toutes les sections. */
export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-5 lg:px-8", className)}>{children}</div>;
}

const TONES = {
  default: "bg-background text-foreground",
  muted: "bg-ice text-foreground dark:bg-card",
  primary: "bg-primary text-primary-foreground dark:bg-card",
} as const;

/** Section de page : fond, marges verticales et largeur de lecture. */
export function Section({
  tone = "default",
  id,
  className,
  children,
  labelledBy,
}: {
  tone?: keyof typeof TONES;
  id?: string;
  className?: string;
  children: ReactNode;
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(TONES[tone], "py-16 lg:py-24", className)}
    >
      <Container>{children}</Container>
    </section>
  );
}
