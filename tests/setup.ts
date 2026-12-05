import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => cleanup())

// jsdom lacks these browser APIs. Minimal stand-ins: enough for components to
// mount; behaviour that depends on them (canvas drawing, real scrolling) is
// checked in the browser, not here.
// Server tests run in the node environment, where there is no window at all.
if (typeof window !== 'undefined') {
  if (!window.matchMedia) {
    window.matchMedia = (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList
  }

  class NoopObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  }
  window.IntersectionObserver ??= NoopObserver as unknown as typeof IntersectionObserver
  window.ResizeObserver ??= NoopObserver as unknown as typeof ResizeObserver

  HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext

  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }

  // Drawn eyes ask where they are on screen; jsdom draws nothing, so nowhere.
  const svg = SVGElement.prototype as unknown as { getScreenCTM?: () => DOMMatrix | null }
  svg.getScreenCTM ??= () => null

  window.scrollTo = (() => {}) as typeof window.scrollTo
  Element.prototype.scrollIntoView ??= () => {}
}
