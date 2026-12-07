import { ExternalLink } from "lucide-react";

import { filled } from "@/lib/content";
import { coordinatesFromMapUrl } from "@/lib/maps";

/** Nouakchott : vue par défaut quand aucun lien de carte n'indique l'emplacement exact. */
const NOUAKCHOTT = { lat: 18.0858, lon: -15.9785 };

/**
 * Carte OpenStreetMap pleine largeur (sans clé ni cookie publicitaire). Avec un lien de carte du back-office,
 * elle se centre sur le centre et y place un repère ; sinon elle montre Nouakchott, sans repère.
 */
export function ContactMap({ mapUrl, label }: { mapUrl?: string | undefined; label: string }) {
  const point = coordinatesFromMapUrl(mapUrl);
  const center = point ?? NOUAKCHOTT;
  const span = point ? 0.012 : 0.09;
  const bbox = [
    center.lon - span * 1.6,
    center.lat - span,
    center.lon + span * 1.6,
    center.lat + span,
  ]
    .map((value) => value.toFixed(5))
    .join(",");
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik${
    point ? `&marker=${point.lat},${point.lon}` : ""
  }`;

  return (
    <section aria-label="Carte" className="relative">
      <iframe
        title={`Carte : ${label}`}
        src={src}
        loading="lazy"
        className="block h-[26rem] w-full border-0 grayscale-[20%]"
      />
      {filled(mapUrl) && (
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-5 right-5 inline-flex items-center gap-2 rounded-full bg-brand-accent px-5 py-2.5 text-sm font-bold text-white shadow-lg transition hover:bg-brand-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Itinéraire <ExternalLink aria-hidden="true" className="size-4" />
          <span className="sr-only">(ouvre la carte dans un nouvel onglet)</span>
        </a>
      )}
    </section>
  );
}
