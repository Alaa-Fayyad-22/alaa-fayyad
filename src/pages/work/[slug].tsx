import Head from 'next/head';
import type { GetStaticPaths, GetStaticProps } from 'next';
import WorkPage, { WORK_SLUGS, type WorkSlug } from '../../components/home/WorkPage';
import { projects } from '../../data/portfolio';
import { SITE_NAME, OG_IMAGE, absoluteUrl } from '../../lib/site';
import { buildWebsitesJsonLd, jsonLdScript } from '../../lib/jsonLd';

/** "A, B and C" */
const listNames = (names: string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

/**
 * Per-room SEO. Only rooms with content are indexable; the empty ones stay
 * noindex (and out of sitemap.xml) until they're filled.
 */
const SEO: Record<WorkSlug, { title: string; description: string; indexable: boolean }> = {
  websites: {
    title: 'Websites — Alaa Fayyad, Full-Stack Developer',
    description: `Live websites designed and built end to end by Alaa Fayyad, a full-stack developer in Beirut: ${listNames(
      projects.map((p) => p.title),
    )}.`,
    indexable: true,
  },
  apis: {
    title: 'APIs & Integrations — Alaa Fayyad, Full-Stack Developer',
    description: 'REST APIs and integrations by Alaa Fayyad, a full-stack developer in Beirut, Lebanon.',
    indexable: false,
  },
  automation: {
    title: 'Automation — Alaa Fayyad, Full-Stack Developer',
    description: 'Automation, scraping and data work by Alaa Fayyad, a full-stack developer in Beirut, Lebanon.',
    indexable: false,
  },
};

/**
 * /work/apis, /work/websites, /work/automation — the rooms behind the homepage
 * arches. Any other slug 404s (fallback: false); the old
 * frontend/design/backend slugs are permanently redirected in next.config.js.
 */
export default function Work({ slug }: { slug: WorkSlug }) {
  const { title, description, indexable } = SEO[slug];
  const url = absoluteUrl(`/work/${slug}`);

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="author" content={SITE_NAME} />
        <meta name="robots" content={indexable ? 'index, follow' : 'noindex'} />
        <meta name="theme-color" content="#161413" />
        <link rel="canonical" href={url} />
        <link rel="icon" href="/favicon.png" />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={OG_IMAGE.url} />
        <meta property="og:image:alt" content={OG_IMAGE.alt} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />

        {slug === 'websites' && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: jsonLdScript(buildWebsitesJsonLd(url, title)) }}
          />
        )}
      </Head>
      <WorkPage slug={slug} />
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: WORK_SLUGS.map((slug) => ({ params: { slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<{ slug: WorkSlug }> = async ({ params }) => ({
  props: { slug: params?.slug as WorkSlug },
});
