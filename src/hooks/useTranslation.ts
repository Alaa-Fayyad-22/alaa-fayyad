import { useEffect, useCallback, useSyncExternalStore } from 'react';
import en from '../messages/en.json';
import ar from '../messages/ar.json';

type Locale = 'en' | 'ar';
type Messages = typeof en;
const messages: Record<Locale, Messages> = { en, ar };

// Global state so all components share the same locale
let globalLocale: Locale = 'en';
const listeners = new Set<() => void>();

function notifyAll() {
  listeners.forEach(fn => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

const getSnapshot = () => globalLocale;
// The server always renders English. Hydration uses this snapshot, so a part of
// the page that hydrates late (inside a <Suspense> boundary) still matches the
// server HTML even if the saved locale was already applied elsewhere; React
// then re-renders it with the client snapshot.
const getServerSnapshot = (): Locale => 'en';

export function useTranslation() {
  const locale = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    // Read the saved locale from localStorage on mount.
    try {
      const saved = localStorage.getItem('lang') as Locale | null;
      if ((saved === 'ar' || saved === 'en') && saved !== globalLocale) {
        globalLocale = saved;
        notifyAll();
      }
    } catch {}
  }, []);

  const toggleLocale = useCallback(() => {
    const next: Locale = globalLocale === 'en' ? 'ar' : 'en';
    globalLocale = next;
    try { localStorage.setItem('lang', next); } catch {}
    notifyAll();
  }, []);

  const t = messages[locale];
  const isRTL = locale === 'ar';

  return { t, locale, isRTL, toggleLocale };
}
