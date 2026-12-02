import { act, Suspense } from 'react';
import { TextEncoder } from 'util';
import { hydrateRoot, type Root } from 'react-dom/client';
import Home from '../src/pages/index';

// The page as Next serves it: server HTML first, then hydrateRoot on the client.
// HomePage splits the page into <Suspense> boundaries so React hydrates it in
// small time-sliced chunks instead of one long task; these tests guard the two
// ways that can go wrong.

jest.mock('next/router', () => ({
  useRouter: () => ({ push: jest.fn(), pathname: '/', asPath: '/' }),
}));

// Like the real ones, Vercel's <Analytics/> and <SpeedInsights/> wrap
// themselves in a Suspense boundary, which is exactly what made a sync locale
// update during hydration fail (React error #421) before they were memoized.
jest.mock('@vercel/analytics/next', () => ({
  Analytics: () => (
    <Suspense fallback={null}>
      <span data-testid="va" hidden />
    </Suspense>
  ),
}));
jest.mock('@vercel/speed-insights/next', () => ({
  SpeedInsights: () => (
    <Suspense fallback={null}>
      <span data-testid="si" hidden />
    </Suspense>
  ),
}));

class NoopIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
(globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = NoopIntersectionObserver;

// hydrateRoot is driven by hand here (no testing-library render), so tell React
// that act() is in use.
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let savedLang: string | null = null;
beforeEach(() => {
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem: jest.fn((k: string) => (k === 'lang' ? savedLang : null)),
      setItem: jest.fn(),
    },
    writable: true,
  });
});

async function serverRenderThenHydrate(lang: string | null) {
  // jsdom has no TextEncoder, which react-dom/server needs at import time.
  (globalThis as unknown as { TextEncoder: unknown }).TextEncoder ??= TextEncoder;
  const { renderToString } = await import('react-dom/server');
  savedLang = null; // the server never sees the visitor's storage
  const container = document.createElement('div');
  // next/head picks useLayoutEffect whenever `window` exists, which jsdom
  // provides even for this "server" render; React then warns about it. That is
  // an artifact of rendering both sides in one environment, so drop just it.
  const consoleError = console.error;
  const spy = jest.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
    if (typeof args[0] === 'string' && args[0].includes('useLayoutEffect does nothing on the server')) return;
    consoleError(...args);
  });
  try {
    container.innerHTML = renderToString(<Home />);
  } finally {
    spy.mockRestore();
  }
  document.body.appendChild(container);
  const serverStory = container.querySelector('#story');
  const serverContact = container.querySelector('#contact');

  savedLang = lang;
  const onRecoverableError = jest.fn();
  let root: Root | undefined;
  await act(async () => {
    root = hydrateRoot(container, <Home />, { onRecoverableError });
  });
  // Let the deferred (offscreen-priority) boundaries finish hydrating.
  for (let i = 0; i < 5; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
  return { container, serverStory, serverContact, onRecoverableError, unmount: () => act(() => root?.unmount()) };
}

describe('homepage hydration', () => {
  it('hydrates the server HTML in place, without recoverable errors', async () => {
    const { container, serverStory, serverContact, onRecoverableError, unmount } = await serverRenderThenHydrate(null);
    expect(onRecoverableError).not.toHaveBeenCalled();
    // Same DOM nodes: the sections were hydrated, not thrown away and re-rendered.
    expect(container.querySelector('#story')).toBe(serverStory);
    expect(container.querySelector('#contact')).toBe(serverContact);
    await unmount();
  });

  it('switches to a saved Arabic locale without breaking hydration', async () => {
    const { container, serverStory, onRecoverableError, unmount } = await serverRenderThenHydrate('ar');
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(container.querySelector('#story')).toBe(serverStory);
    // Every part of the page, including the late-hydrating ones, ends up in Arabic.
    expect(container.querySelector('h1')?.textContent).toMatch(/[؀-ۿ]/);
    expect(container.querySelector('#contact')?.textContent).toMatch(/[؀-ۿ]/);
    expect(container.querySelector('footer')?.textContent).toMatch(/[؀-ۿ]/);
    expect(container.querySelector('[dir="rtl"]')).not.toBeNull();
    await unmount();
  });
});
