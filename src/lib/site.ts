// Single source of truth for the site's public origin.
//
// Referenced by the SEO tags (canonical / OG / Twitter / JSON-LD), robots.txt,
// and sitemap.xml so the domain is never written out by hand in more than one
// place. Override per-environment with NEXT_PUBLIC_SITE_URL (e.g. to point a
// preview deployment at itself); the production domain is the fallback.
//
// Trailing slashes are stripped so `${SITE_URL}/path` never doubles up.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://alaafayyad.vercel.app').replace(/\/+$/, '');

/** Absolute URL for a site-root-relative path. */
export const absoluteUrl = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

export const SITE_NAME = 'Alaa Fayyad';
export const SITE_TITLE = 'Alaa Fayyad — Full-Stack Developer in Beirut, Lebanon';

// Kept under 160 characters so search results don't truncate it.
export const SITE_DESCRIPTION =
  'Full-stack developer in Beirut building web apps, REST APIs, integrations and automation ' +
  'with Next.js, Python and C#. Available for freelance work.';

/**
 * Date the site's indexable content last changed (YYYY-MM-DD). Used as the
 * sitemap's <lastmod>; bump it by hand when page content changes.
 */
export const SITE_UPDATED = '2026-12-02';

/** OG/Twitter share image. Dimensions are the real intrinsic size of the file. */
export const OG_IMAGE = {
  url: absoluteUrl('/portfolio_screen.png'),
  width: 1360,
  height: 642,
  alt: 'Screenshot of Alaa Fayyad’s portfolio site, showing the terminal-style hero section.',
} as const;

export const AUTHOR_EMAIL = 'alaafayyadp1@gmail.com';
/** country is the ISO 3166-1 alpha-2 code, as schema.org recommends for addressCountry. */
export const AUTHOR_LOCATION = { city: 'Beirut', country: 'LB' } as const;
// Only profiles that are actually linked from the site. (The Instagram entry in
// Contact.tsx is commented out, so it is deliberately not claimed here.)
export const AUTHOR_GITHUB = 'https://github.com/Alaa-Fayyad-22';
export const AUTHOR_LINKEDIN = 'https://www.linkedin.com/in/alaa-fayyad';
