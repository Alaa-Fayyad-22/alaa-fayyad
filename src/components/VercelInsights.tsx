import { memo } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

/**
 * Vercel Analytics + Speed Insights, memoized so a page re-render (e.g. the
 * locale switching to a saved "ar" right after load) never re-renders them.
 *
 * Both components wrap themselves in a <Suspense> boundary, which React 18
 * hydrates after the rest of the page. Handing that still-dehydrated boundary
 * new props in a synchronous update (which a locale change is) makes React
 * throw it away and client-render it (minified React error #421). With no
 * props and memo(), they are skipped instead.
 */
function VercelInsights() {
  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}

export default memo(VercelInsights);
