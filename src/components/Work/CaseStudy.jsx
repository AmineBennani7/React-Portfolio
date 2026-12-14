import { useEffect, useRef } from "react";
import { useLang } from "../../i18n/context";
import { Media } from "./Media";
import { Pipeline } from "./Pipeline";
import { TrajectoryField } from "./TrajectoryField";
import styles from "./CaseStudy.module.css";

/**
 * Case study in a native modal <dialog>: focus is trapped and Escape closes it.
 */
export function CaseStudy({ project, onClose }) {
  const { t } = useLang();
  const c = t.caseStudy;
  const ref = useRef(null);
  const lastFocus = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (project && !dialog.open) {
      lastFocus.current = document.activeElement;
      dialog.showModal();
      dialog.scrollTop = 0;
      document.body.classList.add("is-locked");
    } else if (!project && dialog.open) {
      dialog.close();
    }
  }, [project]);

  useEffect(() => {
    const dialog = ref.current;
    const onDialogClose = () => {
      document.body.classList.remove("is-locked");
      onClose();
      if (lastFocus.current && document.contains(lastFocus.current)) lastFocus.current.focus();
    };
    dialog.addEventListener("close", onDialogClose);
    return () => dialog.removeEventListener("close", onDialogClose);
  }, [onClose]);

  const onBackdrop = (e) => {
    if (e.target === ref.current) ref.current.close();
  };

  const p = project;
  const cs = p?.caseStudy;
  const sections = cs ? buildSections(cs, p, c) : {};
  const order = cs ? (LAYOUTS[p.slug] || LAYOUTS.default) : [];

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={p ? `cs-${p.slug}` : undefined}
      onClick={onBackdrop}
    >
      {p && (
        <article className={styles.sheet}>
          <header className={styles.header}>
            <div className={styles.headerBar}>
              <span className={styles.crumb}>{c.crumb}</span>
              <button type="button" className={styles.close} onClick={() => ref.current.close()}>
                {c.close} <span aria-hidden="true">✕</span>
              </button>
            </div>
            <p className={styles.meta}>
              {p.discipline}, {p.year}
              {p.status && p.status.tone !== "done" ? `, ${p.status.label}` : ""}
            </p>
            <h2 id={`cs-${p.slug}`} className={styles.title}>
              {p.title}
            </h2>
            <p className={styles.summary}>{p.summary}</p>
            {p.stats && (
              <p className={styles.stats}>
                {p.stats.map(([value, label]) => (
                  <span key={label}>
                    <strong>{value}</strong> {label}
                  </span>
                ))}
              </p>
            )}

            <div className={styles.links}>
              {p.repoPrivate ? (
                <span className={styles.note}>{c.privateNote}</span>
              ) : (
                <a href={p.repo} target="_blank" rel="noreferrer" className={styles.repo}>
                  {c.viewRepo} <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </header>

          <Media
            media={p.cover}
            fit={p.cover.fit || "contain"}
            sizes="(min-width: 1100px) 1000px, 100vw"
            className={styles.cover}
            eager
          />

          {cs.replay && (
            <div className={styles.replay}>
              <TrajectoryField />
            </div>
          )}

          {order.map((key) => sections[key])}

          <footer className={styles.footer}>
            {p.repoPrivate ? (
              <span />
            ) : (
              <a href={p.repo} target="_blank" rel="noreferrer" className={styles.repo}>
                {c.readFull} <span aria-hidden="true">↗</span>
              </a>
            )}
            <button type="button" className={styles.close} onClick={() => ref.current.close()}>
              {c.back}
            </button>
          </footer>
        </article>
      )}
    </dialog>
  );
}

function Block({ title, children }) {
  return (
    <section className={styles.block}>
      <h3 className={styles.blockTitle}>
        {title}
      </h3>
      <div className={styles.blockBody}>{children}</div>
    </section>
  );
}

// Research style studies lead with the problem and the measurements. Visual projects lead with what was built.
const LAYOUTS = {
  default: ["gallery", "problem", "architecture", "implementation", "results", "limitations", "tools"],
  tennis: ["problem", "comparison", "implementation", "gallery", "results", "limitations", "architecture", "tools"],
  clair: ["problem", "architecture", "implementation", "results", "limitations", "tools", "gallery"],
};

function buildSections(cs, p, c) {
  const s = {};
  s.problem = (
    <Block key="problem" title={c.problem}>
      <p className={styles.lead}>{cs.problem}</p>
    </Block>
  );
  s.architecture = (
    <Block key="architecture" title={c.architecture}>
      <Pipeline steps={cs.architecture} label={c.stages(p.title)} />
    </Block>
  );
  s.implementation = (
    <Block key="implementation" title={c.implementation}>
      <ul className={styles.bullets}>
        {cs.implementation.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </Block>
  );
  if (cs.comparison) {
    s.comparison = (
      <Block key="comparison" title={cs.comparison.title}>
        <table className={`${styles.table} ${styles.compare}`}>
          <thead>
            <tr>
              {cs.comparison.head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cs.comparison.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, k) => (
                  <td key={k}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {cs.comparison.note && <p className={styles.note}>{cs.comparison.note}</p>}
      </Block>
    );
  }
  s.tools = (
    <Block key="tools" title={c.tools}>
      <dl className={styles.parts}>
        {cs.ownership.map(([part, by]) => (
          <div key={part}>
            <dt>{part}</dt>
            <dd>{by}</dd>
          </div>
        ))}
      </dl>
    </Block>
  );
  s.results = (
    <Block key="results" title={c.results}>
      <ul className={`${styles.bullets} ${styles.results}`}>
        {cs.results.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      {cs.resultsNote && <p className={styles.note}>{cs.resultsNote}</p>}
    </Block>
  );
  s.limitations = (
    <Block key="limitations" title={c.limitations}>
      <ul className={styles.bullets}>
        {cs.limitations.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </Block>
  );
  s.gallery =
    cs.gallery.length > 0 ? (
      <Block key="gallery" title={c.evidence}>
        <div className={styles.gallery}>
          {cs.gallery.map((g) => (
            <Media
              key={g.image || g.diagram}
              media={g}
              fit={g.fit || "contain"}
              sizes={g.wide ? "(min-width: 1100px) 1000px, 100vw" : "(min-width: 1100px) 500px, 100vw"}
              className={g.wide ? styles.wide : ""}
            />
          ))}
        </div>
      </Block>
    ) : null;
  return s;
}
