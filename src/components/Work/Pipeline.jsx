import styles from "./Pipeline.module.css";

/** Architecture as a plain ordered list, every stage readable at once. */
export function Pipeline({ steps, label }) {
  return (
    <ol className={styles.steps} aria-label={label}>
      {steps.map((s) => (
        <li key={s.label}>
          <span className={styles.label}>{s.label}</span>
          <span className={styles.detail}>{s.detail}</span>
        </li>
      ))}
    </ol>
  );
}
