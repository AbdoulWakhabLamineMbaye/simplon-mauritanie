import { beforeEach, describe, expect, it } from "vitest";

import { storeSidebarCollapsed, storedSidebarCollapsed } from "@/lib/sidebar";

beforeEach(() => {
  localStorage.clear();
});

describe("choix de repli du menu latéral", () => {
  it("vaut déplié par défaut, sans choix mémorisé", () => {
    expect(storedSidebarCollapsed()).toBe(false);
  });

  it("mémorise le repli et le dépliage", () => {
    storeSidebarCollapsed(true);
    expect(localStorage.getItem("smr_admin_sidebar")).toBe("collapsed");
    expect(storedSidebarCollapsed()).toBe(true);

    storeSidebarCollapsed(false);
    expect(localStorage.getItem("smr_admin_sidebar")).toBe("expanded");
    expect(storedSidebarCollapsed()).toBe(false);
  });

  it("ignore une valeur inconnue dans le stockage", () => {
    localStorage.setItem("smr_admin_sidebar", "nimporte-quoi");
    expect(storedSidebarCollapsed()).toBe(false);
  });
});
