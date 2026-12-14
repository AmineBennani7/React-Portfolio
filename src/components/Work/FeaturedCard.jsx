import { useLang } from "../../i18n/context";
import { Media } from "./Media";
import styles from "./FeaturedCard.module.css";

export function FeaturedCard({ project: p, onOpen, lead = false }) {
  const { t } = useLang();
  const hasCase = Boolean(p.caseStudy);
  const cover = p.cardCover || p.cover;
  return (
    <li id={`project-${p.slug}`} className={`${styles.card} ${lead ? styles.lead : ""}`} data-reveal>
      <article aria-labelledby={`p-${p.slug}`} className={styles.inner}>
        {hasCase ? (
          <button
            type="button"
            className={styles.mediaButton}
            onClick={() => onOpen(p.slug)}
            aria-label={t.work.openCase(p.title)}
            tabIndex={-1}
          >
            <Media media={cover} fit={cover.fit || "contain"} ratio="16 / 10" sizes="(min-width: 900px) 46vw, 100vw" showCaption={false} />
          </button>
        ) : (
          <Media media={cover} fit={cover.fit || "contain"} ratio="16 / 10" sizes="(min-width: 900px) 46vw, 100vw" showCaption={false} />
        )}

        {cover.credit && (
          <p className={styles.credit}>
            <a href={cover.credit.href} target="_blank" rel="noreferrer">
              {cover.credit.text}
            </a>
          </p>
        )}

        <div className={styles.body}>
          <p className={styles.meta}>
            <span>{p.discipline}</span>
            <span>{p.year}</span>
          </p>
          <h3 id={`p-${p.slug}`} className={styles.title}>
            {p.title}
          </h3>
          <p className={styles.summary}>{p.summary}</p>
          {p.stats && (
            <ul className={styles.figures} aria-label={t.work.results}>
              {p.stats.map(([value, label]) => (
                <li key={label}>
                  <strong>{value}</strong> {label}
                </li>
              ))}
            </ul>
          )}
          {p.status && p.status.tone !== "done" && (
            <p className={`${styles.status} ${styles[p.status.tone]}`}>{p.status.label}</p>
          )}
          <ul className={styles.tags} aria-label={t.work.techLabel}>
            {p.tags.slice(0, 5).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className={styles.actions}>
            {hasCase && (
              <button type="button" className={styles.primary} onClick={() => onOpen(p.slug)}>
                {t.work.caseStudy} <span aria-hidden="true">→</span>
              </button>
            )}
            {p.repo && p.repoPrivate && <span className={styles.private}>{t.work.privateRepo}</span>}
            {p.repo && !p.repoPrivate && (
              <a className={styles.secondary} href={p.repo} target="_blank" rel="noreferrer">
                GitHub <span aria-hidden="true">↗</span>
                <span className="visually-hidden">{t.work.repoFor(p.title)}</span>
              </a>
            )}
            {(p.links || []).map((l) => (
              <a
                key={l.href}
                className={styles.secondary}
                href={l.href}
                {...(l.external ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                {l.label} {l.external && <span aria-hidden="true">↗</span>}
              </a>
            ))}
          </div>
        </div>
      </article>
    </li>
  );
}
