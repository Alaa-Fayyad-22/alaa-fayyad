import { useEffect, type DependencyList } from 'react';

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/**
 * Run `cb` once the page has loaded AND the main thread is idle, so non-critical
 * startup work (observers, timers, idle animations) stays out of the way of
 * hydration and first paint. `timeout` caps how long an idle slot may take to
 * arrive. Falls back to setTimeout where requestIdleCallback is missing
 * (Safari, jsdom). Returns a cancel function.
 */
export function afterIdle(cb: () => void, timeout = 1500): () => void {
  if (typeof window === 'undefined') return () => {};
  const w = window as IdleWindow;
  let idleId = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let cancelled = false;

  const schedule = () => {
    if (cancelled) return;
    if (w.requestIdleCallback) idleId = w.requestIdleCallback(cb, { timeout });
    else timer = setTimeout(cb, 1);
  };

  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });

  return () => {
    cancelled = true;
    window.removeEventListener('load', schedule);
    if (idleId && w.cancelIdleCallback) w.cancelIdleCallback(idleId);
    if (timer) clearTimeout(timer);
  };
}

/**
 * useEffect, but the body runs after load + idle (see afterIdle). The cleanup it
 * returns runs on unmount / dep change, or never if it hadn't started yet.
 */
export function useIdleEffect(effect: () => void | (() => void), deps: DependencyList): void {
  useEffect(() => {
    let cleanup: void | (() => void);
    const cancel = afterIdle(() => {
      cleanup = effect();
    });
    return () => {
      cancel();
      if (typeof cleanup === 'function') cleanup();
    };
    // deps are forwarded from the caller
  }, deps);
}
