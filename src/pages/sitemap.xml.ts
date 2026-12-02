import type { GetServerSideProps } from 'next';
import { SITE_URL, SITE_UPDATED } from '../lib/site';

// Only indexable documents are listed: `/` and `/work/websites`. Left out on
// purpose: `/classic` and `/vs` (older designs of the homepage, noindex with a
// canonical/noindex of their own) and `/work/apis`, `/work/automation` (empty
// rooms, noindex until they have content). Section fragments (#work, #story, …)
// are not separate documents. Arabic is a client-side toggle on the same URL, not
// a separate page, so only en + x-default alternates are declared; add an "ar"
// alternate once Arabic has its own URL.
const PAGES: { path: string; priority: string }[] = [
  { path: '/', priority: '1.0' },
  { path: '/work/websites', priority: '0.8' },
];

function body(lastmod: string) {
  const page = (path: string, priority: string) => `  <url>
    <loc>${SITE_URL}${path}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}${path}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}${path}" />
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>
  </url>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${PAGES.map((p) => page(p.path, p.priority)).join('\n')}
</urlset>
`;
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=86400, stale-while-revalidate');
  // A real "content last changed" date, not the request date.
  res.write(body(SITE_UPDATED));
  res.end();
  return { props: {} };
};

// Never rendered — getServerSideProps writes the response directly.
export default function Sitemap() {
  return null;
}
