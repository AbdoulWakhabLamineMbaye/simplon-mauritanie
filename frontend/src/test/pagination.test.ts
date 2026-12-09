import { describe, expect, it } from "vitest";

import { pageSearch, paginate } from "@/lib/pagination";

describe("pageSearch", () => {
  it("garde une page entière supérieure à 1, et rien sinon", () => {
    expect(pageSearch("3")).toEqual({ page: 3 });
    expect(pageSearch(2)).toEqual({ page: 2 });
    expect(pageSearch("1")).toEqual({});
    expect(pageSearch("0")).toEqual({});
    expect(pageSearch("2.5")).toEqual({});
    expect(pageSearch("abc")).toEqual({});
    expect(pageSearch(undefined)).toEqual({});
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 8 }, (_, index) => index);

  it("découpe la liste en pages", () => {
    expect(paginate(items, 2, 6)).toEqual({ page: 2, pages: 2, visible: [6, 7] });
    expect(paginate(items, undefined, 6).visible).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("ramène une page hors limites à la plus proche, et compte une page pour une liste vide", () => {
    expect(paginate(items, 99, 6).page).toBe(2);
    expect(paginate(items, -3, 6).page).toBe(1);
    expect(paginate([], 1, 6)).toEqual({ page: 1, pages: 1, visible: [] });
  });
});
