import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

/**
 * Vitest's jsdom environment copies own properties of the jsdom window onto the
 * global object, but `localStorage` is an accessor on Window.prototype, so it
 * never makes the trip. Expose jsdom's real Storage so code under test can use
 * the bare `localStorage` global exactly as it does in a browser.
 */
const jsdomWindow = (globalThis as { jsdom?: { window: Window } }).jsdom?.window
if (jsdomWindow?.localStorage && !globalThis.localStorage) {
  Object.defineProperty(globalThis, 'localStorage', {
    value: jsdomWindow.localStorage,
    configurable: true,
  })
}

/**
 * jsdom implements neither matchMedia nor scrolling. Components legitimately use
 * both, so stub them rather than making the app defensive about a browser API
 * that every real browser has.
 */
if (!globalThis.matchMedia) {
  globalThis.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList
}

globalThis.scrollTo = () => {}

afterEach(() => {
  cleanup()
  localStorage.clear()
})
