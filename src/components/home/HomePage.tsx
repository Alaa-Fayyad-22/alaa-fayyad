import { Suspense, useEffect, useRef } from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import styles from './home.module.css';
import { useDocumentLocale } from './useDocumentLocale';
import LampCord from './LampCord';
import TopNav from './TopNav';
import Hero from './Hero';
import WorkArches from './WorkArches';
import Story from './Story';
import ContactSection from './ContactSection';
import HomeFooter from './HomeFooter';

/*
 * Each part of the page sits in its own <Suspense> boundary. Nothing in here
 * suspends, so the server HTML is exactly the same, but React 18 hydrates every
 * boundary as its own low-priority, time-sliced unit of work instead of one long
 * blocking task for the whole page. A click on a part that hasn't hydrated yet
 * makes React hydrate that part first and then replays the event.
 *
 * The elements are module-level constants on purpose: a boundary that is still
 * waiting to hydrate must not receive new props (that forces React to hydrate it
 * synchronously), and a constant element is the same object on every render of
 * HomePage, so React skips it entirely.
 */
const LAMP = (
  <Suspense fallback={null}>
    <LampCord />
  </Suspense>
);
const NAV = (
  <Suspense fallback={null}>
    <TopNav />
  </Suspense>
);
const MAIN = (
  <main>
    <Suspense fallback={null}>
      <Hero />
    </Suspense>
    <Suspense fallback={null}>
      <WorkArches />
    </Suspense>
    <Suspense fallback={null}>
      <Story />
    </Suspense>
    <Suspense fallback={null}>
      <ContactSection />
    </Suspense>
  </main>
);
const FOOTER = (
  <Suspense fallback={null}>
    <HomeFooter />
  </Suspense>
);

/**
 * The redesigned homepage ("/"). The page is fully server-rendered and the hero
 * is visible from the first paint; `data-ready` (set on mount) is what arms
 * the scroll-reveal hiding in the stylesheet, so nothing stays invisible if JS
 * never runs. It is written straight to the DOM rather than through state so
 * that arming it doesn't re-render the page.
 */
export default function HomePage() {
  const { isRTL, locale } = useTranslation();
  const rootRef = useRef<HTMLDivElement>(null);

  useDocumentLocale(isRTL, locale);
  useEffect(() => {
    rootRef.current?.setAttribute('data-ready', 'true');
  }, []);

  return (
    <div ref={rootRef} className={styles.root} dir={isRTL ? 'rtl' : 'ltr'} data-lang={locale}>
      {LAMP}
      {NAV}
      {MAIN}
      {FOOTER}
    </div>
  );
}
