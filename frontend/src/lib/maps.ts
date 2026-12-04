// Lecture des liens de carte saisis dans le back-office (page Contact › Nos centres).

/**
 * Coordonnées lues dans un lien de carte du back-office (Nos centres › Lien de carte) :
 * Google Maps (`@lat,lon`, `?q=lat,lon`) ou OpenStreetMap (`mlat`/`mlon`, `#map=z/lat/lon`).
 */
export function coordinatesFromMapUrl(
  url: string | undefined,
): { lat: number; lon: number } | null {
  if (!url) return null;
  const patterns = [
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|query|ll)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /mlat=(-?\d+(?:\.\d+)?)&mlon=(-?\d+(?:\.\d+)?)/,
    /#map=\d+\/(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      const lat = Number(match[1]);
      const lon = Number(match[2]);
      if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return { lat, lon };
    }
  }
  return null;
}
