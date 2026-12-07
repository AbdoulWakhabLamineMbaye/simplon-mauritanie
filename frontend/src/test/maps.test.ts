import { describe, expect, it } from "vitest";

import { coordinatesFromMapUrl } from "@/lib/maps";

describe("liens de carte", () => {
  it("lit les coordonnées des liens Google Maps et OpenStreetMap", () => {
    expect(
      coordinatesFromMapUrl("https://www.google.com/maps/place/X/@18.0861,-15.9752,17z"),
    ).toEqual({
      lat: 18.0861,
      lon: -15.9752,
    });
    expect(coordinatesFromMapUrl("https://maps.google.com/?q=18.09,-15.97")).toEqual({
      lat: 18.09,
      lon: -15.97,
    });
    expect(
      coordinatesFromMapUrl(
        "https://www.openstreetmap.org/?mlat=18.08&mlon=-15.96#map=16/18.08/-15.96",
      ),
    ).toEqual({ lat: 18.08, lon: -15.96 });
  });

  it("ignore un lien sans coordonnées", () => {
    expect(coordinatesFromMapUrl("https://maps.app.goo.gl/abc")).toBeNull();
    expect(coordinatesFromMapUrl(undefined)).toBeNull();
  });
});
