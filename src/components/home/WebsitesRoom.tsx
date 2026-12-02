import Image from 'next/image';
import { useTranslation } from '../../hooks/useTranslation';
import { logEvent } from '../../lib/track';
import { projects, type Project } from '../../data/portfolio';
import styles from './home.module.css';
import { cx } from '../workspace/cx';
import { useReveal } from './useReveal';

const SLUG = 'websites';

/** liveLabel when set, otherwise the live URL's hostname. */
function frameLabel(p: Project): string {
  if (p.liveLabel) return p.liveLabel;
  try {
    return new URL(p.live).hostname;
  } catch {
    return p.live;
  }
}

function ProjectRow({ p, index }: { p: Project; index: number }) {
  const { t, isRTL } = useTranslation();
  const w = t.home.workPage;
  const [ref, shown] = useReveal<HTMLElement>();
  const title = isRTL ? p.titleAr : p.title;
  const built = isRTL ? p.builtAr : p.built;
  const track = (link: 'live' | 'code') => () => logEvent('work_project_open', { slug: SLUG, project: p.title, link });

  return (
    <article
      ref={ref}
      className={cx(styles.pRow, index % 2 === 1 && styles.pRowFlip, styles.rv, shown && styles.rvIn)}
      data-testid="websites-row"
      aria-labelledby={`project-${p.id}`}
    >
      <div className={styles.pShot}>
        <div className={styles.pBar} aria-hidden="true">
          <span className={styles.edDot} style={{ background: '#e06c5a' }} />
          <span className={styles.edDot} style={{ background: '#e0b45a' }} />
          <span className={styles.edDot} style={{ background: '#6cc28a' }} />
          <span className={cx(styles.mono, styles.pUrl)}>{frameLabel(p)}</span>
        </div>
        {p.image && (
          <div className={styles.pView}>
             <Image
              src={p.image}
              alt={isRTL ? p.imageAltAr : p.imageAlt}
              fill
              sizes="(max-width: 900px) calc(100vw - 40px), 640px"
              // The first row is near the top of the page; the rest load lazily.
              loading={index === 0 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : undefined}
              // Next's optimizer refuses SVG by default, so serve it as-is.
              unoptimized={p.image.endsWith('.svg')}
              className={styles.pImg}
            />
          </div>
        )}
      </div>

      <div className={styles.pBody}>
        <span className={cx(styles.mono, styles.pMeta)}>
          {String(index + 1).padStart(2, '0')}
          {p.year && ` · ${p.year}`}
        </span>
        <h2 id={`project-${p.id}`} className={styles.pTitle}>
          {title}
        </h2>
        <p className={styles.pDesc}>{isRTL ? p.descriptionAr : p.description}</p>
        {built && (
          <div className={styles.pBuilt}>
            <span className={cx(styles.mono, styles.pBuiltLabel)}>{w.built}</span>
            <p>{built}</p>
          </div>
        )}
        <ul className={styles.pTags}>
          {p.tags.map((tag) => (
            <li key={tag} className={styles.mono}>
              {tag}
            </li>
          ))}
        </ul>
        <div className={styles.ctas}>
          {p.live && (
            <a
              href={p.live}
              target="_blank"
              rel="noopener noreferrer"
              className={cx(styles.btn, styles.btnPrimary, styles.pBtn)}
              aria-label={`${w.visit.replace(' ↗', '')} — ${title} (${w.newTab})`}
              onClick={track('live')}
            >
              {w.visit}
            </a>
          )}
          {/* {p.github && (
            <a
              href={p.github}
              target="_blank"
              rel="noopener noreferrer"
              className={cx(styles.btn, styles.pBtn)}
              aria-label={`${w.code} — ${title} (${w.newTab})`}
              onClick={track('code')}
            >
              {w.code}
            </a>
          )} */}
        </div>
      </div>
    </article>
  );
}

/** The room behind the middle arch: one row per live project, in data order. */
export default function WebsitesRoom() {
  const { t } = useTranslation();
  return (
    <section className={styles.pList} aria-label={t.home.workPage.projectsAria}>
      {projects.map((p, i) => (
        <ProjectRow key={p.id} p={p} index={i} />
      ))}
    </section>
  );
}
