import "@testing-library/jest-dom/vitest";

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {},
});

// Radix Switch (dans un label) s'appuie sur ResizeObserver, absent de jsdom.
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.defineProperty(window, "ResizeObserver", {
  writable: true,
  value: ResizeObserverMock,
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

// Radix (Select, Checkbox) s'appuie sur les API Pointer Events absentes de jsdom.
Object.defineProperties(Element.prototype, {
  hasPointerCapture: { writable: true, value: () => false },
  setPointerCapture: { writable: true, value: () => {} },
  releasePointerCapture: { writable: true, value: () => {} },
  scrollIntoView: { writable: true, value: () => {} },
});
