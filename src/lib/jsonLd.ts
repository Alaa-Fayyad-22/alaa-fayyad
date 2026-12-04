import { projects, type Project } from '../data/portfolio';
import {
  SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION, OG_IMAGE, absoluteUrl,
  AUTHOR_EMAIL, AUTHOR_GITHUB, AUTHOR_LINKEDIN, AUTHOR_LOCATION,
} from './site';

// Every value below is derived from real data in portfolio.ts / site.ts —
// nothing here is invented for SEO's sake. Each page emits a single @graph, and
// every page uses the same @ids, so the Person / project nodes are one entity
// across the site and works reference the Person by @id instead of repeating it.
export const PERSON_ID = `${SITE_URL}/#person`;
const SITE_ID = `${SITE_URL}/#website`;
const projectId = (p: Project) => `${SITE_URL}/#project-${p.id}`;

/** Escape `<` so a `</script>` substring in any field can't break out of the tag. */
export const jsonLdScript = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

function personNode() {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: SITE_NAME,
    url: SITE_URL,
    email: `mailto:${AUTHOR_EMAIL}`,
    jobTitle: 'Full-Stack Developer',
    image: OG_IMAGE.url,
    address: {
      '@type': 'PostalAddress',
      addressLocality: AUTHOR_LOCATION.city,
      addressCountry: AUTHOR_LOCATION.country,
    },
    // Only profiles actually linked from the site.
    sameAs: [AUTHOR_GITHUB, AUTHOR_LINKEDIN],
    knowsAbout: [
      'Next.js', 'React', 'TypeScript', 'Python', 'Django', 'Flask', 'C#', 'ASP.NET',
      'REST APIs', 'Automation', 'Web Scraping', 'Supabase',
    ],
  };
}

/** A live project. WebSite is a CreativeWork subtype, so every property here is valid. */
/** A live project, as a creative work authored by the Person. */
function projectNode(p: Project) {
  return {
    '@type': 'CreativeWork',
    '@id': projectId(p),
    name: p.title,
    alternateName: p.titleAr,
    description: p.description,
    url: p.live,
    image: absoluteUrl(p.image),
    keywords: p.tags.join(', '),
    // The repo is linked via sameAs (codeRepository belongs to SoftwareSourceCode).
    sameAs: [p.github],
    author: { '@id': PERSON_ID },
  };
}

/** Homepage (and /classic, /vs): Person + this site + the projects. */
export function buildJsonLd() {
    const website = {
    '@type': 'WebSite',
    '@id': SITE_ID,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    alternateName: ['Alaa Fayyad Portfolio', 'علاء فياض'],
    description: SITE_DESCRIPTION,
    inLanguage: ['en', 'ar'],
    author: { '@id': PERSON_ID },
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [personNode(), website, ...projects.map(projectNode)],
  };
}

/** /work/websites: the projects as an ordered ItemList, authored by the same Person. */
export function buildWebsitesJsonLd(pageUrl: string, name: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      personNode(),
      {
        '@type': 'ItemList',
        '@id': `${pageUrl}#projects`,
        url: pageUrl,
        name,
        numberOfItems: projects.length,
        itemListElement: projects.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: projectNode(p),
        })),
      },
    ],
  };
}
