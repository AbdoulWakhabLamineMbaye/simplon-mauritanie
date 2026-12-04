import { SlantedHero } from "@/components/layout/SlantedHero";

/** Bandeau rouge d'une fiche formation : retour aux formations, pastille (étiquette de la formation), titre. */
export function TrainingDetailHero({
  title,
  badge,
}: {
  title: string;
  badge?: string | undefined;
}) {
  return (
    <SlantedHero
      title={title}
      badge={badge}
      back={{ to: "/formations", label: "Toutes les formations" }}
    />
  );
}
