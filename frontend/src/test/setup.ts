import "@testing-library/jest-dom/vitest";

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {},
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// jsdom ne fournit pas ces API des navigateurs, utilisées par le carrousel (Embla) et les apparitions au
// défilement : versions inertes pour les tests.
class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
for (const name of ["IntersectionObserver", "ResizeObserver"] as const) {
  if (!(name in window)) {
    Object.defineProperty(window, name, { writable: true, value: InertObserver });
    Object.defineProperty(globalThis, name, { writable: true, value: InertObserver });
  }
}
